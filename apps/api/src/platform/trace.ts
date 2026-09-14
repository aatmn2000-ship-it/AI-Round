export type Span = {
  name: string;
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  startMs: number;
  endMs?: number;
  attributes: Record<string, string | number | boolean>;
};

export type Tracer = {
  startSpan(name: string, attributes?: Span["attributes"]): StartedSpan;
};

export type StartedSpan = {
  span: Span;
  end(extra?: Span["attributes"]): Span;
};

function id(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 16);
}

export function createTracer(traceId = crypto.randomUUID().replaceAll("-", "")): Tracer {
  return {
    startSpan(name, attributes = {}) {
      const span: Span = {
        name,
        traceId,
        spanId: id(),
        startMs: Date.now(),
        attributes: { ...attributes },
      };
      return {
        span,
        end(extra = {}) {
          span.endMs = Date.now();
          span.attributes = { ...span.attributes, ...extra };
          return span;
        },
      };
    },
  };
}
