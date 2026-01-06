# Comment via Reaction - Documentation

## Overview

The comment via reaction feature allows users to create comments quickly by clicking on predefined reaction buttons instead of typing text. When a reaction is clicked, the system automatically creates a comment containing that reaction.

## Workflow

### 1. Display Reaction Buttons

The `ReactionWrapper` component will:
- Fetch available reactions from API via `commentReactionService.search()`
- Display reactions as buttons with their text/content

### 2. Handle Reaction Click

When user clicks a reaction button:
- Call API `commentService.create()` with parameters:
  - `objectId`: ID of the post/feed
  - `objectType`: Object type (usually "feed")
  - `commentReactionId`: ID of the selected reaction
- Create a new comment containing the reaction

### 3. Callback and UI Update

After successfully creating comment:
- `onReaction` callback is called with response data
- In `FeedCard`, this callback will:
  - Open comment section (`setOpenComment(true)`)
  - Add reaction comment to the comments list

## Code Implementation

### ReactionWrapper Component

```tsx
// Fetch reactions on component mount
useEffect(() => {
  getReactions();
}, []);

// Handle reaction click
const onReactionClick = async (reaction) => {
  try {
    const res = await commentService.create({
      objectId,
      objectType,
      commentReactionId: reaction._id
    });
    onReaction(res); // Callback after success
  } catch (e) {
    showError(e);
  }
};

// Render reaction buttons
return (
  reactions.length ?
    <div className={style['reaction-wrapper']}>
      <strong>Reactions</strong>
      {reactions.map((r) => (
        <Button onClick={() => onReactionClick(r)}>
          {r.content}
        </Button>
      ))}
    </div> : null
);
```

### FeedCard Integration

```tsx
// Callback to handle reaction
const onReaction = (res) => {
  setOpenComment(true); // Open comment section
  if (listRef.current !== null) {
    onSuccess({ ...res.data, isAuth: true, canDelete: true });
  }
};

// Render ReactionWrapper
<ReactionWrapper
  objectId={feed._id}
  objectType="feed"
  onReaction={onReaction}
/>
```

## API Endpoints

### Fetch Reactions
- **Service**: `commentReactionService.search()`
- **Purpose**: Get list of available reactions

### Create Reaction Comment
- **Service**: `commentService.create(params)`
- **Parameters**:
  - `objectId`: string - ID of the reacted object
  - `objectType`: string - Object type (e.g., "feed")
  - `commentReactionId`: string - ID of the selected reaction
- **Response**: Comment object with reaction data

## Processing Flow

1. User clicks reaction button on feed card
2. `ReactionWrapper.onReactionClick()` is called
3. API call creates comment with reaction
4. `onReaction` callback triggers
5. `FeedCard` opens comment section and adds new comment to list
6. UI updates to display reaction comment

## Benefits

- **Quick Interaction**: Allows users to react quickly without typing text
- **Emotional Response**: Express emotions through predefined reactions
- **Seamless Integration**: Reaction comments display like normal comments
- **Performance**: Uses dynamic imports to optimize bundle size
- **Coach**: Coaches can enable or disable the comment or reaction function separately
