export const clerkAppearance = {
  variables: {
    colorPrimary: "var(--color-primary)",
    colorBackground: "var(--color-card)",
    colorText: "var(--color-foreground)",
    colorTextSecondary: "var(--color-muted-foreground)",
    colorInputBackground: "var(--color-background)",
    colorInputText: "var(--color-foreground)",
    colorDanger: "var(--color-destructive)",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full border-0 bg-transparent p-0 shadow-none",
    headerTitle: "text-2xl font-semibold tracking-tight",
    headerSubtitle: "text-sm text-muted-foreground",
    socialButtonsBlockButton: "border-border",
    dividerLine: "bg-border",
    dividerText: "text-muted-foreground",
    formFieldLabel: "text-sm font-medium",
    formFieldInput: "border-input bg-background",
    formButtonPrimary:
      "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
    footerActionLink: "text-primary font-medium hover:underline",
  },
};
