import { useUser } from "@clerk/clerk-react";
import { Activity, MessageCircle } from "lucide-react";
import { Constants } from "@/constants";
import { AvatarDropdown } from "./avatar-dropdown";

export function Header({ onContact }: { onContact?: () => void }) {
  const { user } = useUser();
  return (
    <header className="orbit-header">
      <a className="orbit-logo" href="/">
        <Activity strokeWidth={2.5} />
        {Constants.APP_NAME}
      </a>
      {onContact && (
        <button
          className="orbit-contact"
          aria-label="Emergency contact"
          onClick={onContact}
        >
          <MessageCircle size={21} />
        </button>
      )}
      {user && (
        <AvatarDropdown
          fullName={user.fullName}
          imageUrl={user.imageUrl}
          email={user.primaryEmailAddress?.emailAddress}
        />
      )}
    </header>
  );
}
