"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Band, Button, Card, Dialog, SectionHeading, Textarea } from "./ui";
import { Reveal } from "./Reveal";
import { ServiceIcon } from "./site/ServiceIcon";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import { useSessionHint } from "@/contexts/SessionHintContext";
import { requestService } from "@/lib/services/actions";
import { PROBLEMS, slugOf, type Solution } from "@/lib/services/catalogue";
import { appPath } from "@/lib/paths";

/*
  The solution cards. They are the catalogue's nine problems (lib/services/catalogue.ts), the same list the footer's Solutions
  links and the workspace's Services page read; each card's id is its slug, so a footer link lands on its card.
  "Request This Service": signed in, it posts the request the workspace's Services form posts; signed out, it opens the one
  inquiry dialog with this service as the topic. The session is the browser's hint (never read on the server), so the page stays static.
*/

/** The signed-in visitor's request: what they need, posted as /id/services posts it. */
function RequestForm({ item, onDone }: { item: Solution; onDone: () => void }) {
  const [message, setMessage] = useState("");
  const [state, setState] = useState<{ kind: "idle" } | { kind: "sending" } | { kind: "sent"; ref: string } | { kind: "error"; message: string }>({ kind: "idle" });

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!message.trim()) {
      setState({ kind: "error", message: "Tell us what you need before sending." });
      return;
    }
    setState({ kind: "sending" });
    try {
      const answer = await requestService({ service: slugOf(item.title), message });
      setState(answer.ok ? { kind: "sent", ref: answer.ref } : { kind: "error", message: answer.error });
    } catch {
      setState({ kind: "error", message: "Network error. Please check your connection." });
    }
  };

  if (state.kind === "sent") {
    return (
      <div className="flex flex-col items-center py-4 text-center" data-request-sent={state.ref}>
        <CheckCircle2 className="mb-4 h-12 w-12 text-ok" aria-hidden="true" />
        <h3 className="m-0 mb-2 font-display text-lg font-semibold text-ink">Request sent</h3>
        <p className="m-0 text-sm leading-relaxed text-text-muted" role="status">
          <strong>{state.ref}</strong> is with the PineBrook team for <strong>{item.title}</strong>. You can follow it under Services in your workspace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href={appPath("/services#requests")}>Open My Requests</Button>
          <Button variant="secondary" onClick={onDone}>Done</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-4 border-t border-rule pt-6">
      <h3 className="m-0 font-display text-base font-semibold text-ink">Take this forward</h3>
      <Textarea label="What do you need?" required rows={4} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="The problem, the systems involved and when you need it solved." />
      {state.kind === "error" ? (
        <p className="m-0 text-sm font-medium text-bad" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={state.kind === "sending"} className="w-full">
        {state.kind === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending</span>
          </>
        ) : (
          "Request This Service"
        )}
      </Button>
    </form>
  );
}

export function ExecutionGap() {
  const { openModal } = useInquiryModal();
  const { signedIn } = useSessionHint();
  const [selected, setSelected] = useState<Solution | null>(null);
  // The dialog keeps the last card's text while it closes.
  const last = useRef<Solution | null>(null);
  if (selected) last.current = selected;
  const shown = selected ?? last.current;

  const close = () => setSelected(null);
  // Signed out: the one inquiry dialog, with this service as its topic. The card's dialog closes first, as the menu's does.
  const ask = (item: Solution) => {
    close();
    window.setTimeout(() => openModal(item.title), 0);
  };

  return (
    <Band tone="alt" id="solutions" className="overflow-hidden">
      <Reveal>
        <SectionHeading
          align="center"
          title="Great strategies need"
          accent="great execution."
          lead="Most organisations have the strategic vision to scale, but falter at operational reality. PineBrook turns strategy into results through technology, modernisation and operational excellence."
          className="max-w-[56rem]"
        />
      </Reveal>

      <ul className="mx-0 mt-16 mb-0 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
        {PROBLEMS.map((item, index) => (
          <Reveal as="li" key={item.title} id={slugOf(item.title)} delay={index * 0.05} className="flex scroll-mt-28">
            <Card
              as="button"
              type="button"
              interactive
              onClick={() => setSelected(item)}
              aria-haspopup="dialog"
              className="flex min-h-[168px] w-full cursor-pointer md:min-h-[200px] flex-col items-start justify-between gap-6 text-left"
            >
              <span className="flex flex-col items-start gap-4">
                <ServiceIcon icon={item.icon} className="h-8 w-8 text-primary" />
                <span className="font-display text-xl font-semibold leading-snug text-ink">{item.title}</span>
              </span>
              <span className="text-sm font-medium text-link">Explore the solution &rarr;</span>
            </Card>
          </Reveal>
        ))}
      </ul>

      <Dialog open={selected !== null} onClose={close} title={shown?.title ?? ""} description={shown?.description}>
        {shown ? (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="m-0 mb-2 font-display text-base font-semibold text-ink">How we solve it</h3>
              <p className="m-0 text-sm leading-relaxed text-text">{shown.solution}</p>
            </div>
            {signedIn ? (
              <RequestForm key={shown.title} item={shown} onDone={close} />
            ) : (
              <div className="flex flex-col gap-3 border-t border-rule pt-6">
                <h3 className="m-0 font-display text-base font-semibold text-ink">Take this forward</h3>
                <p className="m-0 text-sm leading-relaxed text-text-muted">Tell us a little about you and what you need. A PineBrook partner replies within 24 business hours.</p>
                <Button className="w-full" onClick={() => ask(shown)}>
                  Request This Service
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </Dialog>
    </Band>
  );
}
