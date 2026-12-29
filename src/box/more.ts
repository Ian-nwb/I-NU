/** Packages for some lessons: routes, loading data, a store, a small Firebase. They use the same React as boot.ts, see vite.config.ts. */
import * as Query from '@tanstack/react-query';
import { createElement, useEffect, type ReactNode } from 'react';
import * as Router from 'react-router';
import * as RouterDom from 'react-router/dom';
import * as Zustand from 'zustand';
import * as Middleware from 'zustand/middleware';
import { Cloud, type CloudWorld } from '../cloud/cloud.ts';
import { Timestamp } from '../cloud/rules.ts';
import { phone } from '../cloud/sdk.ts';
import type { Own } from './boot.ts';

/** One cloud, and packages for every phone that looks at it. `tell` writes into the console. */
export function phones(world: CloudWorld, tell: (t: string) => void): (i: number) => Own {
  const clock = { now: () => Date.now(), set: (f: () => void, ms: number) => setTimeout(f, ms) };
  Timestamp.clock = clock.now;
  const cloud = new Cloud(world, clock);
  return (i) => ({ packages: phone(cloud, { error: tell }, world.who?.[i]) });
}
/** The page in the box has no address of its own. So its router remembers one, and tells it to the bar above the page. */
export function shelve(shelf: Record<string, unknown>, at: { path: string; say: (path: string) => void; back?: () => void }): void {
  const Bar = () => {
    const { pathname, search } = Router.useLocation();
    const go = Router.useNavigate();
    useEffect(() => {
      at.back = () => void go(-1);
      at.say(pathname + search);
    }, [pathname, search, go]);
    return null;
  };
  const BrowserRouter = ({ children }: { children?: ReactNode }) => createElement(Router.MemoryRouter, { initialEntries: [at.path] }, createElement(Bar), children);
  const createBrowserRouter: typeof Router.createMemoryRouter = (routes, o) => {
    const r = Router.createMemoryRouter(routes, { ...o, initialEntries: [at.path] });
    const tell = () => at.say(r.state.location.pathname + r.state.location.search);
    r.subscribe(tell);
    at.back = () => void r.navigate(-1);
    setTimeout(tell);
    return r;
  };
  shelf['react-router'] = { ...Router, BrowserRouter, createBrowserRouter };
  shelf['react-router/dom'] = RouterDom;
  shelf['@tanstack/react-query'] = Query;
  shelf['zustand'] = Zustand;
  shelf['zustand/middleware'] = Middleware;
}
