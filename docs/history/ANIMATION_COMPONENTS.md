# Animation Components

## Overview
Created distinct animation components for each Component subtopic to provide unique visual representations.

## New Animation Components

### 1. LifecycleAnimationCanvas (`lifecycle-animation.ts`)
- **Selector**: `app-lifecycle-animation`
- **Purpose**: Visualizes Angular component lifecycle hooks
- **Animation**: Shows sequential flow through all lifecycle hooks (constructor → ngOnChanges → ngOnInit → ngDoCheck → ngAfterContentInit → ngAfterViewInit → ngOnDestroy)
- **Visual Features**:
  - Color-coded boxes for each lifecycle hook
  - Animated arrows showing flow between hooks
  - Pulse effect highlighting the currently active hook
  - Phase indicator showing which hook is executing

### 2. SignalsAnimationCanvas (`signals-animation.ts`)
- **Selector**: `app-signals-animation`
- **Purpose**: Demonstrates reactive signal flow in Angular
- **Animation**: Shows data flowing from signal → computed → effect
- **Visual Features**:
  - Three boxes representing signal(), computed(), and effect()
  - Live value updates showing reactivity
  - Pulsing arrows indicating automatic updates
  - Golden particles flowing through the reactive graph
  - Demonstrates how changes propagate automatically

### 3. TemplatesAnimationCanvas (`templates-animation.ts`)
- **Selector**: `app-templates-animation`
- **Purpose**: Illustrates Angular template syntax and directives
- **Animation**: Shows various template directives and binding types
- **Visual Features**:
  - Circular nodes for each directive type (@if, @for, @switch)
  - Binding symbols (event bindings (), two-way [()])
  - Pipe operator visualization
  - Pulsing effect on each element
  - Data particles flowing through the template

### 4. StylesAnimationCanvas (`styles-animation.ts`)
- **Selector**: `app-styles-animation`
- **Purpose**: Demonstrates component styling and view encapsulation
- **Animation**: Shows style cascading and specificity layers
- **Visual Features**:
  - Four layers showing style precedence (Global → Component → Inline → Bindings)
  - Cascading effect with visual offset
  - Specificity indicators
  - View encapsulation boundary visualization
  - CSS property flow animation
  - Style binding symbols with pulse effects

## Animation Type Mapping

The `topics-data.json` file now uses these animation types:

| Animation Type | Component Used | Subtopic |
|---------------|----------------|----------|
| `lifecycle` | LifecycleAnimationCanvas | Lifecycle Hooks |
| `signals` | SignalsAnimationCanvas | Signal Reactivity |
| `templates` | TemplatesAnimationCanvas | Templates |
| `styles` | StylesAnimationCanvas | Styles |
| `component` | ComponentAnimationCanvas | (legacy/fallback) |
| `router` | RouterAnimationCanvas | All Router subtopics |
| `forms` | FormsAnimationCanvas | All Forms subtopics |

## Technical Implementation

### Common Features
All animation components share:
- Canvas-based rendering using HTML5 Canvas API
- `requestAnimationFrame` for smooth 60fps animations
- Signal-based state management
- Proper cleanup in `ngOnDestroy` to prevent memory leaks
- Responsive 800x400 canvas size
- Gradient background (purple theme)
- Self-contained with inline styles

### Integration
The animations are integrated in `topic-display.ts`:
```typescript
imports: [
  ComponentAnimationCanvas,
  RouterAnimationCanvas,
  FormsAnimationCanvas,
  LifecycleAnimationCanvas,    // NEW
  SignalsAnimationCanvas,       // NEW
  TemplatesAnimationCanvas,     // NEW
  StylesAnimationCanvas         // NEW
]
```

And rendered in `topic-display.html` via @switch statement:
```html
@switch (data.tabs.animation.animationType) {
  @case ('lifecycle') { <app-lifecycle-animation /> }
  @case ('signals') { <app-signals-animation /> }
  @case ('templates') { <app-templates-animation /> }
  @case ('styles') { <app-styles-animation /> }
  // ... other cases
}
```

## Testing
To test the animations:
1. Navigate to Components topic
2. Click on each subtopic:
   - **Lifecycle Hooks** → See lifecycle sequence animation
   - **Signal Reactivity** → See reactive signal flow
   - **Templates** → See template directives visualization
   - **Styles** → See style cascading layers
3. Each subtopic should now display its own unique animation

## Future Enhancements
Potential improvements:
- Add interactive controls (play/pause, speed adjustment)
- Add tooltips on hover for educational purposes
- Create animation variations for other topics (Services, Directives, Pipes)
- Add transition effects between animation states
- Make animations respond to user interactions
