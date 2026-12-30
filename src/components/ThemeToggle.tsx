import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/ThemeProvider"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="rounded-full w-9 h-9 relative"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={isDark ? "Alternar para modo claro" : "Alternar para modo escuro"}
      aria-label={isDark ? "Alternar para modo claro" : "Alternar para modo escuro"}
    >
      <Sun className="h-[1.1rem] w-[1.1rem] rotate-0 scale-100 transition-all motion-reduce:transition-none dark:-rotate-90 dark:scale-0" aria-hidden="true" />
      <Moon className="absolute h-[1.1rem] w-[1.1rem] rotate-90 scale-0 transition-all motion-reduce:transition-none dark:rotate-0 dark:scale-100" aria-hidden="true" />
      <span className="sr-only">
        {isDark ? "Alternar para modo claro" : "Alternar para modo escuro"}
      </span>
    </Button>
  )
}
