/** The package `ws`: lines that stay open, in both directions. */
import { EventEmitter, Server, type IncomingMessage, type Ports } from './http.ts';

type Any = any;
/** What goes to somebody outside: who, and what. */
export type Frame = [who: string, text: string];
export class WebSocket extends EventEmitter {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  readonly OPEN = 1;
  readonly CLOSED = 3;
  readyState = 1;
  protocol = '';
  readonly #out: (text: string) => void;
  constructor(out: (text: string) => void) {
    super();
    this.#out = out;
  }
  send(data: Any, done?: Any): void {
    // Whoever is gone gets nothing, and that is no crash.
    if (this.readyState === 1) this.#out(typeof data === 'string' ? data : new TextDecoder().decode(data as Uint8Array));
    (typeof done === 'function' ? done : undefined)?.();
  }
  close(code = 1005, reason = ''): void {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.#out(`(closed, ${code}${reason ? `, ${reason}` : ''})`);
    queueMicrotask(() => this.emit('close', code, reason));
  }
  /** The other side has hung up. */
  gone(code = 1001): void {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.emit('close', code, '');
  }
  terminate(): void {
    this.close(1006);
  }
  /** A phone that is still there answers by itself. */
  ping(): void {
    if (this.readyState === 1) queueMicrotask(() => this.emit('pong'));
  }
  pong(): void {}
}
export class WebSocketServer extends EventEmitter {
  readonly clients = new Set<WebSocket>();
  readonly options: { server?: Server; port?: number; path?: string; noServer?: boolean };
  constructor(o: WebSocketServer['options'], ports: Ports) {
    super();
    this.options = o;
    if (o.server) (o.server as Server & { wss?: WebSocketServer }).wss = this;
    else if (o.port) {
      const s = new Server((_q, r) => void r.writeHead(426, { 'Content-Type': 'text/plain' }).end('Upgrade Required'), ports).listen(o.port) as Server & { wss?: WebSocketServer };
      s.wss = this;
    }
  }
  /** The door is open: from now on, both can talk. */
  welcome(req: IncomingMessage, out: (text: string) => void): WebSocket {
    const s = new WebSocket(out);
    this.clients.add(s);
    s.on('close', () => this.clients.delete(s));
    this.emit('connection', s, req);
    return s;
  }
  handleUpgrade(req: IncomingMessage, socket: Any, _head: unknown, done: (s: WebSocket, req: IncomingMessage) => void): void {
    const s = new WebSocket(socket.out);
    this.clients.add(s);
    s.on('close', () => this.clients.delete(s));
    socket.taken = s;
    done(s, req);
  }
  close(done?: () => void): void {
    for (const c of this.clients) c.close(1001);
    queueMicrotask(() => done?.());
  }
}
export const sockets = (ports: Ports): Record<string, Any> => {
  const Own = class extends WebSocketServer {
    constructor(o: WebSocketServer['options']) {
      super(o, ports);
    }
  };
  Object.defineProperty(Own, 'name', { value: 'WebSocketServer' });
  return { ws: Object.assign(WebSocket, { WebSocket, WebSocketServer: Own, Server: Own, default: WebSocket }) };
};
