import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

@Directive({
  selector: '[vpvReveal]',
  standalone: true,
})
export class RevealOnScrollDirective implements OnInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer: IntersectionObserver | null = null;

  readonly vpvRevealDelay = input<number>(0);

  ngOnInit(): void {
    const element = this.el.nativeElement;
    element.classList.add('vpv-reveal');

    const delay = this.vpvRevealDelay();
    if (delay > 0) {
      element.style.transitionDelay = `${delay}ms`;
    }

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      element.classList.add('vpv-reveal-visible');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            element.classList.add('vpv-reveal-visible');
            this.observer?.unobserve(element);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
