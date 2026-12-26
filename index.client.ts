import type { PluginClientContext } from "@getpaseo/plugin/client";
import { installChrome } from "./client/web";

// Windows 2000 "Windows Standard" (light) and win2kcss dark.css (dark) schemes.
export default function contribute(client: Pick<PluginClientContext, "addTheme">) {
  client.addTheme({
    id: "windows-2000",
    name: "Windows 2000",
    appearance: "light",
    colors: {
      background: "#d4d0c8", // ButtonFace
      foreground: "#000000", // WindowText
      raised: "#ffffff", // Window
      control: "#ffffff", // Window
      border: "#808080", // ButtonShadow
      accent: "#0a246a", // Hilight
      mutedForeground: "#404040", // ButtonDkShadow
      ring: "#808080", // GrayText
      sidebar: "#ffffff", // Window
      sidebarHover: "#d4d0c8", // ButtonFace
      sidebarSelected: "#a6caf0", // GradientActiveCaption (readable black text on native; web overrides to Hilight)
      surface3: "#d4d0c8", // ButtonFace
      surface4: "#808080", // ButtonShadow
    },
  });
  client.addTheme({
    id: "windows-2000-dark",
    name: "Windows 2000 Dark",
    appearance: "dark",
    colors: {
      background: "#33383e", // --sys-face
      foreground: "#ffffff", // --sys-text
      raised: "#1b1e22", // --sys-window
      control: "#1b1e22", // --sys-window
      border: "#707478", // --sys-hilight
      accent: "#1c4f7c", // --sys-sel / --sys-title
      mutedForeground: "#a4a6a8", // --sys-gray-text
      ring: "#707478", // --sys-hilight
      sidebar: "#1b1e22", // --sys-window
      sidebarHover: "#33383e", // --sys-face
      sidebarSelected: "#1c4f7c", // --sys-sel
      surface3: "#33383e", // --sys-face
      surface4: "#50585f", // --sys-ititle
    },
  });
  return installChrome();
}
