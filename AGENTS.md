<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Extra history entries (back-button sentinel, open-panel buffer) must spread the existing `window.history.state` into the new entry: TanStack Router's `__TSR_key`/`__TSR_index` have to survive, or the router jumps to "/" on the next back press. Read the screen the user was on by mirroring `pushState`/`replaceState` calls (src/hooks/use-back-to-home.ts), never from React router state, which is already updated by the time a popstate listener runs.

- ESP32 provisioning uses direct client-to-device HTTP and a manual web fallback; never proxy Wi-Fi credentials through app servers. Native capabilities must be supplied through the typed WifiAdapter, because this web stack has no Wi-Fi scanning/switching APIs.
