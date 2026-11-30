import { GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon, WhatsAppIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type SocialName = "linkedin" | "github" | "instagram" | "whatsapp" | "email";

const ICON = { linkedin: LinkedInIcon, github: GitHubIcon, instagram: InstagramIcon, whatsapp: WhatsAppIcon, email: MailIcon } as const;

/**
 * A social or contact glyph drawn as inline SVG (no image request, nothing to
 * break): Negro Piano on a marfil tile on light grounds, marfil on piano on
 * dark grounds, through the ground's own tokens.
 */
export function SocialTile({ name, className }: { name: SocialName; className?: string }) {
  const Icon = ICON[name];
  return (
    <span className={cn("social-tile", className)} data-social={name}>
      <Icon className="size-[18px]" />
    </span>
  );
}
