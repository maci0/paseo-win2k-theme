import type { PluginClientContext } from "@getpaseo/plugin/client";
import { installChrome } from "./client/web";

// Windows 2000 "Windows Standard" (light) and win2kcss dark.css (dark) schemes.
export default function contribute(client: Pick<PluginClientContext, "addTheme">) {
  const removeLight = client.addTheme({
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
      foregroundExtraMuted: "#595959", // accessible GrayText (4.55:1 on ButtonFace)
      ring: "#808080", // GrayText
      sidebar: "#ffffff", // Window
      sidebarHover: "#d4d0c8", // ButtonFace
      sidebarSelected: "#a6caf0", // GradientActiveCaption (readable black text on native; web overrides to Hilight)
      surface3: "#ffffff", // Window (distinct native bubble/chip fill; web overrides to --sys-face)
      surface4: "#808080", // ButtonShadow
    },
  });
  const removeDark = client.addTheme({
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
      foregroundExtraMuted: "#a4a6a8", // --sys-gray-text (4.84:1 on --sys-face)
      ring: "#707478", // --sys-hilight
      sidebar: "#1b1e22", // --sys-window
      sidebarHover: "#33383e", // --sys-face
      sidebarSelected: "#143757", // deep Win2K navy (5.02:1 with mutedForeground on native; web overrides to --sys-sel)
      surface3: "#24282d", // --sys-app-workspace (distinct native bubble/chip fill; web overrides to --sys-face)
      surface4: "#50585f", // --sys-ititle
    },
  });
  const removeChrome = installChrome();
  return () => {
    removeChrome();
    const lightCleanup = removeLight?.();
    const darkCleanup = removeDark?.();
    if (lightCleanup || darkCleanup) {
      return Promise.all([lightCleanup, darkCleanup]).then(() => {});
    }
  };
}
