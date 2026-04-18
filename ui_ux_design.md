# UI/UX Design System & Architecture

## 1. Design Philosophy
The AI Resume Builder aims for a **Minimal, Professional, and Trustworthy** aesthetic. It must feel like a premium SaaS application (e.g., Notion, Vercel, Stripe) to reassure users that the resulting resume will be of high quality.

- **Clean over Cluttered**: Let the user's content (their resume) be the hero.
- **Dynamic yet Subtle**: Use micro-animations (like the floating AI sparkles) to make the interface feel alive without being distracting.
- **AI as an Enabler, not a Gimmick**: AI features are highlighted with purposeful accents (violet/indigo gradients) rather than overwhelming the interface.

## 2. Color Palette
We use a refined color palette designed to evoke creativity (Purple/Violet) and trust (Slate/Blue).

| Role | Color | Hex code | Usage |
|------|-------|----------|-------|
| **Primary** | Indigo 600 | `#4F46E5` | Primary buttons, active states, key highlights |
| **Accent (AI)** | Violet 500 | `#8B5CF6` | AI generation buttons, gradients, "magic" features |
| **Background** | Slate 50 | `#FAFAFA` | App background, landing page sections |
| **Surface** | White | `#FFFFFF` | Cards, forms, resume preview areas |
| **Text Main** | Slate 900 | `#0F172A` | Headings, primary text |
| **Text Muted**| Slate 500 | `#64748B` | Subtitles, placeholders, secondary text |
| **Border** | Slate 200 | `#E2E8F0` | Dividers, card borders, input borders |
| **Success** | Emerald 500| `#10B981` | Success states, high ATS score indicators |

## 3. Typography
**Font Family:** `Inter`, sans-serif (Google Fonts)
Inter is highly legible, modern, and looks great on all screen sizes.

- **Headings (H1-H3):** Font weight 700 or 800. High contrast, tight leading (line-height: 1.2), tight letter-spacing.
- **Body Text:** Font weight 400. Relaxed leading (line-height: 1.6) for readability.
- **Micro-copy / Labels:** Font weight 500/600, uppercase, slight letter-spacing.

## 4. Component Structure

### Landing Page (`index.html`)
- **Hero Section**: Huge value proposition, gradient text string, high-converting CTA, and a visual 3D abstract representation of a resume being "built".
- **Social Proof Stats**: Clean minimal layout for "10,000+ Resumes Created".
- **Features Grid**: Clean glassmorphic/bordered cards with bright, tinted Lucide icons.
- **Template Showcase**: Interactive horizontal grid showing templates with hover badges.

### Dashboard (`dashboard.html`)
- **Sidebar Navigation**: Fixed left-side vertical navigation (Dashboard, My Resumes, Settings).
- **Welcome Header**: Simple greeting with a prominent "New Resume +" action button.
- **Resume Grid**: Cards representing existing resumes with visual thumbnails, last edited time, and quick action icons (Edit, Download, Trash).
- **Create New Slot**: First card is always a dashed-border "Create New" area explicitly inviting interaction.

### Resume Editor Form (`editor.html`)
The editor adopts a **Split-Screen Layout**:
- **Top Navigation**: Fixed header with Doc Name editor, sync status, and primary Download/Template actions.
- **Left Pane (Form)**: Vertical stepper for sections (Personal, Education, Experience...). Form fields are large, padding-heavy, with clear focus outlines using the primary color.
- **Right Pane (Live Preview)**: A dark-slate background acting as the "desk", with a white centered absolute A4 canvas. Includes a zoom/device toggle toolbar at the bottom.
- **AI Integration**: Inline UI ghost-buttons nested inside Textareas (like the Experience input) offering "✨ AI Write" capabilities locally to the context.

## 5. UX Suggestions to Implement

1. **Zero Blank-Page Syndrome**: 
   When users click "Create New Resume", don't just dump them into a blank form. Prompt them with options: "Start from Scratch", "Upload existing PDF", or "LinkedIn Import".
   
2. **Contextual AI Generation**:
   Instead of asking the user for an ambiguous "Summary", allow them to write their jobs/experience first, and then have the AI read that data to *suggest* a summary.

3. **Sticky Progress (Stepper)**:
   The list of logical steps (Personal Info, Experience, Education, Skills) should remain visible at all times, making navigation incredibly fast rather than forcing the user to strictly hit "Next, Next, Next".

4. **Auto-Save Visibility**:
   Place a small indicator near the document title that says "Cloud Syncing..." or "Saved 1m ago". This builds immense trust and relieves anxiety.

5. **Focus Mode**:
   When typing in a large textarea (like a job description), slightly dim the rest of the application so the user can zone in on writing content.

6. **Mobile Editing Compromise**:
   Editing a resume on mobile is frustrating. The layout correctly stacks the left and right pane on screens `< 1024px`, prioritizing the *Form* first. Provide a floating Action Button (FAB) or use the view toggles to quickly jump to the Preview pane.
