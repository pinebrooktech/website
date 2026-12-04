import { Button } from "@/components/ui";
import { Logo } from "./Logo";
import "./site.css";

export function SlimHeader() {
  return (
    <header className="site-slimbar" data-theme="light">
      <Logo eager />
      <div className="site-slimbar__end">
        <a className="site-slimbar__help" href="mailto:it@pinebrooktechnologies.com">Trouble signing in?</a>
        <Button variant="secondary" href="/" className="site-slimbar__back">Back to pinebrooktechnologies.com</Button>
      </div>
    </header>
  );
}
