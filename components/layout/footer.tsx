import Link from 'next/link'

// Minimalist yarn ball with needles logo
function YarnLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="20" cy="22" r="10" />
      <path d="M12 18 Q20 14, 28 18" />
      <path d="M12 22 Q20 26, 28 22" />
      <path d="M14 26 Q20 22, 26 26" />
      <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2" />
      <circle cx="5" cy="5" r="1.5" fill="currentColor" />
      <line x1="34" y1="6" x2="22" y2="18" strokeWidth="2" />
      <circle cx="35" cy="5" r="1.5" fill="currentColor" />
    </svg>
  )
}

// Logo with text
function Logo() {
  return (
    <div className="flex items-center gap-2">
      <YarnLogo className="h-8 w-8 text-primary" />
      <span className="font-serif text-xl font-bold text-foreground">ThreadHub</span>
    </div>
  )
}

const footerLinks = {
  about: [
    { label: 'О нас', href: '/about' },
    { label: 'Наша команда', href: '/about#team' },
  ],
  help: [
    { label: 'Как заказать', href: '/how-to-order' },
    { label: 'Возврат', href: '/returns' },
    { label: 'Оплата', href: '/payment' },
    { label: 'Частые вопросы', href: '/faq' },
  ],
  contacts: [
    { label: 'Связаться с нами', href: '/contact' },
    { label: 'Партнёрство', href: '/partnership' },
    { label: 'Для мастеров', href: '/for-creators' },
  ],
}

const socialLinks = [
  { label: 'VK', href: 'https://vk.com', icon: 'VK' },
  { label: 'Telegram', href: 'https://t.me', icon: 'TG' },
]

export function Footer() {
  return (
    <footer className="bg-muted/50 border-t border-border">
      {/* Knit braid border pattern */}
      <div className="knit-braid-border w-full" />

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Logo />
            <p className="text-sm text-muted-foreground leading-relaxed">
              ThreadHub — вяжем вместе. Уютная платформа для любителей рукоделия.
            </p>
            <p className="text-sm text-muted-foreground">
              Email: <a href="mailto:support@threadhub.ru" className="text-primary hover:underline">support@threadhub.ru</a>
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {social.icon}
                </Link>
              ))}
            </div>
          </div>

          {/* About */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-4">О нас</h3>
            <ul className="space-y-2">
              {footerLinks.about.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-4">Помощь</h3>
            <ul className="space-y-2">
              {footerLinks.help.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="font-serif text-lg font-semibold mb-4">Контакты</h3>
            <ul className="space-y-2">
              {footerLinks.contacts.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ThreadHub. Все права защищены.
            </p>
            <p className="text-sm text-muted-foreground">
              Сделано с любовью
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
