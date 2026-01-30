# UI Animations and Polish Guide

This document describes all animations and UI polish features added to the file video storage application.

## Global Animations

All animations are defined in `src/index.css` and can be used throughout the application.

### Keyframe Animations

1. **fadeIn** - Smooth fade in from transparent to opaque (0.3s)
2. **fadeInUp** - Fade in with upward slide motion (0.4s)
3. **fadeInDown** - Fade in with downward slide motion (0.4s)
4. **scaleIn** - Zoom in effect from 90% to 100% scale (0.3s)
5. **slideUp** - Slide up with fade (0.3s)
6. **slideDown** - Slide down with fade (0.3s)
7. **pulse** - Continuous pulsing opacity effect (2s infinite)
8. **shimmer** - Shimmer effect for loading states (2s infinite)
9. **bounce** - Bouncing motion (1s infinite)
10. **spin** - Rotation animation (1s infinite)
11. **progressBar** - Progress bar fill animation

### Utility Classes

- **animate-fadeIn** - Apply fade in animation
- **animate-fadeInUp** - Apply fade in up animation
- **animate-fadeInDown** - Apply fade in down animation
- **animate-scaleIn** - Apply scale in animation
- **animate-slideUp** - Apply slide up animation
- **animate-slideDown** - Apply slide down animation
- **animate-pulse** - Apply pulse animation
- **animate-shimmer** - Apply shimmer animation
- **animate-bounce** - Apply bounce animation
- **animate-spin** - Apply spin animation

### Transition Classes

- **transition-smooth** - Smooth transitions (0.3s cubic-bezier)
- **transition-fast** - Fast transitions (0.15s cubic-bezier)

### Hover Effects

- **hover-lift** - Lift element up on hover (-2px translateY)
- **hover-glow** - Glow shadow effect on hover
- **button-press** - Scale down on click (0.95 scale)

### Other Features

- **tooltip** - Tooltip on hover (use with `data-tooltip` attribute)
- **skeleton** - Loading skeleton with shimmer effect
- **ripple** - Material design ripple effect on click
- **smooth-scroll** - Smooth scrolling behavior

## Component-Specific Animations

### App.tsx

- **Main container**: fadeIn animation on page load
- **File info card**: fadeInDown + hover-lift + smooth transitions
- **Action buttons**:
  - button-press for tactile feedback
  - hover-glow for visual emphasis
  - Tooltips for accessibility
- **Breadcrumbs**: fadeInDown with 0.1s delay
- **Filter/Sort bar**: fadeInUp with 0.2s delay
- **Content containers**: fadeInUp with 0.3s delay + hover-lift

### GridView.tsx

- **Empty state**:
  - fadeIn for container
  - animate-bounce for folder icon
  - fadeInUp for text with staggered delays
- **Grid items**:
  - fadeInUp with staggered delays (0.03s * index, max 0.5s)
  - hover-lift for elevation effect
  - button-press for click feedback
  - Tooltips showing item type and name
- **Selection checkmark**: scaleIn animation when selected

### ListView.tsx

- **Empty state**:
  - fadeIn for container
  - animate-bounce for folder icon
  - fadeInUp for text with staggered delays
- **List items**:
  - fadeInUp with staggered delays (0.03s * index, max 0.5s)
  - hover-lift for elevation effect
  - button-press for click feedback
  - Tooltips showing item type and name
- **Selection checkmark**: scaleIn animation when selected

### Modal Windows

All modals include:
- **fadeIn** background overlay
- **scaleIn** modal container
- **slideDown** animation for error messages
- **Animated progress bars** for all operations:
  - CreateFolderModal: Progress bar during folder creation
  - FileUploadModal: Individual progress bars for each file
  - DeleteConfirmModal: Progress bar during deletion
  - RenameItemModal: Progress bar during rename

### Other Components

- **Header**: Smooth transitions on theme toggle and time updates
- **Breadcrumbs**: Hover effects on navigation items
- **FilterSortBar**: Smooth transitions between states
- **ViewModeToggle**: Smooth transitions between grid/list modes
- **SelectionActionBar**: slideUp animation when appearing
- **ContinueWatchingBanner**: Smooth slide and fade transitions

## Accessibility Features

### Focus Indicators
- All interactive elements have visible focus outlines
- Focus outline: 2px solid accent color with 2px offset
- Rounded corners for better appearance

### Reduced Motion
- Respects `prefers-reduced-motion` media query
- Animations are reduced to 0.01ms for users who prefer reduced motion
- Ensures accessibility for motion-sensitive users

### Tooltips
- Appear on hover with smooth transitions
- Positioned above elements with arrow pointer
- Theme-aware colors and styling
- Accessible text for screen readers

## Performance Optimizations

1. **Staggered Animations**: List/grid items animate in sequence but with a max delay cap to prevent long waits
2. **Hardware Acceleration**: Transform and opacity animations use GPU acceleration
3. **Efficient Transitions**: cubic-bezier easing functions for natural motion
4. **Conditional Animations**: Animations only applied when needed

## Theme Integration

All animations respect the current theme:
- Colors use CSS custom properties (--accent, --bg-*, --text-*)
- Smooth theme transitions (0.3s ease)
- Consistent shadows and borders
- Theme-aware tooltips and overlays

## Best Practices Applied

1. **Progressive Enhancement**: Core functionality works without animations
2. **Consistent Timing**: Related animations use similar durations
3. **Natural Motion**: Easing functions create realistic movement
4. **Visual Feedback**: All interactions provide immediate visual response
5. **Loading States**: Skeleton loaders and spinners for async operations
6. **Micro-interactions**: Subtle animations enhance user experience without being distracting

## Usage Examples

### Adding fade in animation to a component:
```tsx
<div className="animate-fadeIn">Content</div>
```

### Adding staggered animations:
```tsx
{items.map((item, index) => (
  <div
    key={item.id}
    className="animate-fadeInUp"
    style={{ animationDelay: `${index * 0.05}s` }}
  >
    {item.name}
  </div>
))}
```

### Adding hover effects:
```tsx
<button className="hover-lift hover-glow button-press">
  Click me
</button>
```

### Adding tooltips:
```tsx
<button
  className="tooltip"
  data-tooltip="Click to open"
>
  Open
</button>
```

## Summary

The application now features:
- 40+ animation classes and keyframes
- Smooth transitions throughout the UI
- Hover effects on all interactive elements
- Tooltips for improved accessibility
- Progress bars for all async operations
- Micro-animations for better user feedback
- Full theme integration
- Performance optimizations
- Accessibility support (reduced motion, focus indicators)

All animations enhance the user experience without compromising functionality or performance.
