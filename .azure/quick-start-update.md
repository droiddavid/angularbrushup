# Quick Start: Updating Topic Content

## The Problem You're Solving

**Example Scenario:**
You notice that the Component Lifecycle Hooks section is missing several important hooks:
- Missing: `ngOnDestroy`, `ngAfterContentInit`, `ngAfterContentChecked`, etc.
- Only has: `ngOnInit`, `ngOnChanges`, `ngDoCheck`

**Old Way:** Delete the entire topic and regenerate everything ❌
**New Way:** Update just the "Key Features" list ✅

---

## Step-by-Step Guide

### Step 1: Navigate to the Topic
Go to the topic page you want to update. For example:
- Homepage → Components → Basics

### Step 2: Click Edit Button
Look for the **"✏️ Edit"** button in the top right corner of the Info tab.

```
┌───────────────────────────────────────────────────┐
│  Component Basics              [✏️ Edit]          │
├───────────────────────────────────────────────────┤
│  Components are the building blocks of Angular    │
│  applications...                                  │
└───────────────────────────────────────────────────┘
```

### Step 3: Select What to Update
Choose which part you want to update:

```
┌─────────────────────────────────────────────────────┐
│ Update Section Content                               │
│ Select which part you want to update using AI:       │
│                                                       │
│ [📝 Overview] [📌 Key Features] [💻 Code Example]   │
│                ↑                                      │
│            Click this one                            │
└─────────────────────────────────────────────────────┘
```

**Options:**
- **📝 Overview**: The introductory paragraph
- **📌 Key Features**: The bullet list (lifecycle hooks, features, etc.)
- **💻 Code Example**: The TypeScript code snippet

### Step 4: Enter Instructions
Tell the AI what you want. Be specific!

```
┌─────────────────────────────────────────────────────┐
│ Instructions for AI:                                 │
│ ┌─────────────────────────────────────────────────┐ │
│ │ Include ALL Angular lifecycle hooks:             │ │
│ │ ngOnInit, ngOnDestroy, ngOnChanges,             │ │
│ │ ngAfterViewInit, ngAfterContentInit,            │ │
│ │ ngAfterViewChecked, ngAfterContentChecked,      │ │
│ │ ngDoCheck                                       │ │
│ └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

**Example Instructions:**
- "Include ALL Angular lifecycle hooks with descriptions"
- "Update code to use Angular 20 signals syntax"
- "Add examples for reactive forms validation"
- "Include error handling and edge cases"

### Step 5: Click Update
Press the **"🚀 Update with AI"** button.

```
┌─────────────────────────────────────────────────────┐
│ [🚀 Update with AI]  [Cancel]                        │
└─────────────────────────────────────────────────────┘
```

### Step 6: Wait for AI
You'll see progress messages:

```
🔄 Generating updated content...
```

This takes about 5-10 seconds depending on your LLM provider.

### Step 7: Success!
You'll see a success message:

```
✅ Content updated successfully!
```

The page will automatically refresh to show the updated content.

### Step 8: Verify Changes
Scroll down to see your updated content. For example, the Key Features list now includes:

**Before:**
- Component lifecycle
- Data binding
- Change detection

**After:**
- ngOnInit - Initialize component after Angular sets input properties
- ngOnDestroy - Cleanup before Angular destroys the component
- ngOnChanges - Respond when Angular sets data-bound input properties
- ngDoCheck - Detect and act upon changes Angular can't detect
- ngAfterContentInit - Respond after Angular projects content into view
- ngAfterContentChecked - Respond after Angular checks projected content
- ngAfterViewInit - Respond after Angular initializes component views
- ngAfterViewChecked - Respond after Angular checks component views

---

## Common Use Cases

### 1. Fix Missing Items
**When:** A list is incomplete (e.g., missing lifecycle hooks)

**Instructions:**
```
"Include ALL [items] with descriptions:
- [Item 1]
- [Item 2]
- [Item 3]"
```

### 2. Update Code Syntax
**When:** Code uses old Angular syntax

**Instructions:**
```
"Update to Angular 20 syntax using:
- signals instead of variables
- inject() instead of constructor injection
- standalone components"
```

### 3. Enhance Examples
**When:** Code example is too simple

**Instructions:**
```
"Add:
- Error handling
- Type safety
- Edge cases
- Real-world scenarios"
```

### 4. Expand Overview
**When:** Overview is too brief

**Instructions:**
```
"Expand this overview to include:
- Use cases
- Benefits
- When to use vs alternatives"
```

---

## Tips for Best Results

### ✅ DO:
- Be specific about what you want
- List exact items if you know them
- Mention Angular version if relevant
- Include examples in your instructions

### ❌ DON'T:
- Use vague instructions like "make it better"
- Try to change the entire structure
- Request unrelated content
- Forget to specify details

---

## Troubleshooting

### Button Doesn't Appear
**Check:**
- You're on the Info tab (not Visual or Animation)
- Page has loaded completely
- Browser console for errors

### Update Takes Forever
**Check:**
- LLM provider is configured (Settings)
- API key is valid
- Network connection is stable
- Check browser console for errors

### Content Doesn't Change
**Check:**
- Success message appeared
- Page auto-refreshed
- File was updated in `public/data/`
- Try manually refreshing the page

### Error Messages
- **"No LLM provider configured"**: Go to Settings → Configure LLM
- **"Topic not found"**: Refresh the page
- **"API error"**: Check API key and quota

---

## Real Example: Fixing Lifecycle Hooks

Let's walk through a complete real-world example:

**Scenario:** You're viewing Components → Basics and notice only 3 lifecycle hooks are listed, but Angular has 8.

**Step 1: Click Edit**
Click the "✏️ Edit" button in the top right.

**Step 2: Select Key Features**
Click the "📌 Key Features" button.

**Step 3: Enter Instructions**
Type:
```
Include ALL 8 Angular lifecycle hooks with descriptions:
1. ngOnInit
2. ngOnDestroy  
3. ngOnChanges
4. ngDoCheck
5. ngAfterContentInit
6. ngAfterContentChecked
7. ngAfterViewInit
8. ngAfterViewChecked
```

**Step 4: Click Update**
Press "🚀 Update with AI"

**Step 5: Wait**
Message shows: "🔄 Generating updated content..."

**Step 6: Success**
Message changes to: "✅ Content updated successfully!"

**Step 7: Verify**
Scroll down and see all 8 hooks now listed with descriptions!

**Time Taken:** ~7 seconds
**Content Preserved:** Yes, overview and code example unchanged
**File Updated:** Yes, `public/data/components.json` updated

---

## Quick Reference

### Button Location
```
Info Tab → Top Right → "✏️ Edit"
```

### Update Options
```
📝 Overview       - Introductory paragraph
📌 Key Features   - Bullet list of features/capabilities
💻 Code Example   - TypeScript code snippet
```

### Example Instructions
```
Lifecycle Hooks:
"Include ALL Angular lifecycle hooks with descriptions"

Code Syntax:
"Update to Angular 20 syntax with signals"

Add Details:
"Expand with use cases and examples"

Fix Errors:
"Add proper error handling and null checks"
```

### Process Flow
```
Edit → Select Field → Enter Instructions → Update → Wait → Success → Verify
```

---

## That's It!

You now have a powerful way to keep your Angular content up-to-date without regenerating entire topics. Use it to:

✅ Fix incomplete information
✅ Update to new Angular versions  
✅ Enhance code examples
✅ Add missing details

Happy updating! 🎉
