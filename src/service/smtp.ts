import { randomBytes } from 'node:crypto';
import net from 'node:net';
import tls from 'node:tls';
import type { SmtpConfig } from '../config.ts';
import type { ServiceContext } from './context.ts';

/**
 * The mail of the notices (SC-2026-051), without a dependency: a minimal SMTP client (RFC 5321) that says hello, encrypts
 * (TLS from the start, or STARTTLS), signs in with AUTH PLAIN when there is a user, and sends one plain text message.
 * The password is only in `KB_SMTP_PASSWORD`, never in the configuration. Without encryption it talks only to this
 * machine (`avisos.smtp.security: ninguna` with 127.0.0.1), which is what a test's fake server is.
 */

export const SMTP_PASSWORD_VARIABLE = 'KB_SMTP_PASSWORD';
/** How long a conversation with the mail server may take, in all. */
export const SMTP_TIMEOUT_MS = 15_000;

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

export class SmtpError extends Error {}

/** A header with characters outside ASCII, as RFC 2047 says (UTF-8, base64). */
function encodedWord(text: string): string {
  return /^[ -~]*$/.test(text) ? text : `=?UTF-8?B?${Buffer.from(text, 'utf8').toString('base64')}?=`;
}

/** An address the server takes: no line breaks nor angle brackets, which would let a header or a command in. */
function address(value: string): string {
  if (!/^[^\s<>@]+@[^\s<>@]+$/.test(value)) throw new SmtpError(`dirección de correo inválida: ${value}`);
  return value;
}

/** The message as DATA carries it: headers, the body in base64 lines and CRLF ends. */
export function composeMessage(from: string, message: MailMessage, at = new Date()): string {
  const domain = from.split('@')[1] ?? 'localhost';
  const body = (
    Buffer.from(message.text.replace(/\r?\n/g, '\r\n'), 'utf8')
      .toString('base64')
      .match(/.{1,76}/g) ?? []
  ).join('\r\n');
  return [
    `From: ${address(from)}`,
    `To: ${address(message.to)}`,
    `Subject: ${encodedWord(message.subject.replace(/[\r\n]+/g, ' '))}`,
    `Date: ${at.toUTCString()}`,
    `Message-ID: <${randomBytes(12).toString('hex')}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
  ].join('\r\n');
}

/** One conversation with the server: read a reply (all its lines), write a command. */
class Conversation {
  private socket: net.Socket | tls.TLSSocket;
  private buffer = '';
  private waiting: ((line: string) => void) | undefined;
  private failure: Error | undefined;

  constructor(socket: net.Socket | tls.TLSSocket) {
    this.socket = socket;
    this.listen(socket);
  }

  private listen(socket: net.Socket | tls.TLSSocket): void {
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
      this.buffer += chunk;
      this.deliver();
    });
    socket.on('error', (error) => this.fail(error));
    socket.on('close', () => this.fail(new SmtpError('el servidor de correo cerró la conexión')));
  }

  private fail(error: Error): void {
    this.failure ??= error;
    const waiting = this.waiting;
    this.waiting = undefined;
    waiting?.('');
  }

  /** A whole reply: lines `250-…` go on until one `250 …`. */
  private deliver(): void {
    if (!this.waiting) return;
    const lines = this.buffer.split('\r\n');
    const last = lines.findIndex((line) => /^\d{3}(?: |$)/.test(line));
    if (last < 0) return;
    const reply = lines.slice(0, last + 1).join('\n');
    this.buffer = lines.slice(last + 1).join('\r\n');
    const waiting = this.waiting;
    this.waiting = undefined;
    waiting(reply);
  }

  /** The next reply, which must begin with one of `codes`. */
  async expect(...codes: string[]): Promise<string> {
    const reply = await new Promise<string>((resolve) => {
      this.waiting = resolve;
      this.deliver();
    });
    if (this.failure) throw this.failure;
    if (!codes.some((code) => reply.startsWith(code))) throw new SmtpError(`el servidor de correo respondió: ${reply.split('\n').at(-1)}`);
    return reply;
  }

  async command(line: string, ...codes: string[]): Promise<string> {
    this.socket.write(`${line}\r\n`);
    return this.expect(...codes);
  }

  write(data: string): void {
    this.socket.write(data);
  }

  /** STARTTLS: the same connection, encrypted from now on, with the server's certificate checked. */
  async upgrade(host: string): Promise<void> {
    const plain = this.socket;
    plain.removeAllListeners('data');
    plain.removeAllListeners('close');
    plain.removeAllListeners('error');
    const secure = tls.connect({ socket: plain, servername: host });
    await new Promise<void>((resolve, reject) => {
      secure.once('secureConnect', () => resolve());
      secure.once('error', reject);
    });
    this.socket = secure;
    this.buffer = '';
    this.listen(secure);
  }

  close(): void {
    this.socket.destroy();
  }
}

function connect(config: SmtpConfig): Promise<net.Socket | tls.TLSSocket> {
  return new Promise((resolve, reject) => {
    const socket =
      config.security === 'tls'
        ? tls.connect({ host: config.host, port: config.port, servername: config.host }, () => resolve(socket))
        : net.connect({ host: config.host, port: config.port }, () => resolve(socket));
    socket.once('error', reject);
  });
}

/** Sends one message through `config`, signing in with `password` when the configuration names a user. */
export async function deliver(config: SmtpConfig, password: string | undefined, message: MailMessage): Promise<void> {
  if (config.user && !password) throw new SmtpError(`falta la variable ${SMTP_PASSWORD_VARIABLE} con la contraseña de ${config.user}`);
  const socket = await connect(config);
  const conversation = new Conversation(socket);
  const timer = setTimeout(() => socket.destroy(new SmtpError('el servidor de correo no respondió a tiempo')), SMTP_TIMEOUT_MS);
  try {
    await conversation.expect('220');
    const me = 'kb-mcp';
    let hello = await conversation.command(`EHLO ${me}`, '250');
    if (config.security === 'starttls') {
      if (!/STARTTLS/i.test(hello)) throw new SmtpError('el servidor de correo no ofrece STARTTLS');
      await conversation.command('STARTTLS', '220');
      await conversation.upgrade(config.host);
      hello = await conversation.command(`EHLO ${me}`, '250');
    }
    if (config.user) {
      if (!/AUTH[ =][^\n]*PLAIN/i.test(hello)) throw new SmtpError('el servidor de correo no ofrece AUTH PLAIN');
      const token = Buffer.from(`\u0000${config.user}\u0000${password}`, 'utf8').toString('base64');
      await conversation.command(`AUTH PLAIN ${token}`, '235');
    }
    await conversation.command(`MAIL FROM:<${address(config.from)}>`, '250');
    await conversation.command(`RCPT TO:<${address(message.to)}>`, '250', '251');
    await conversation.command('DATA', '354');
    // A line that starts with a dot gets another one (RFC 5321, 4.5.2); base64 never does, the headers neither.
    conversation.write(`${composeMessage(config.from, message).replace(/^\./gm, '..')}\r\n`);
    await conversation.command('.', '250');
    await conversation.command('QUIT', '221').catch(() => undefined);
  } finally {
    clearTimeout(timer);
    conversation.close();
  }
}

/** Sends one message with the server's configuration; without `avisos.smtp`, it is an error to ask. */
export async function sendMail(ctx: ServiceContext, message: MailMessage): Promise<void> {
  const config = ctx.deps.config.avisos.smtp;
  if (!config) throw new SmtpError('no hay servidor de correo configurado (avisos.smtp)');
  await deliver(config, process.env[SMTP_PASSWORD_VARIABLE], message);
}
