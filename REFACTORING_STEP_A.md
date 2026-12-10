# Refactoring Step A: Foundation Complete ✅

## Files Created

### 1. **types.ts** (74 lines)
Extracted all TypeScript types from ordersData.ts:
- `OrderStatus`, `RxRow`, `OrderFrame`, `OrderLens`, `OrderLog`
- `GlassesOrder`, `OrderColumn`

### 2. **constants.ts** (131 lines)
Merged orderConstants.ts + ordersData.ts constants:
- Visual: `SHADOW`, `FRAME_IMAGES`
- Board: `orderColumns`, `STATUS_STEPS`, `STATUS_LABEL`
- Navigation: `NEXT`, `PREV`, `NEXT_LABEL`, `PREV_LABEL`, `STEPPER_LABELS`
- Domain: `PAY_METHODS`, `MSG_TEMPLATES`

### 3. **data/ordersMock.ts** (314 lines)
Isolated mock data array:
- Contains 7 mock orders (J-1047 through J-1041)
- Used as fallback in OrderDetailPage when API data unavailable
- **Note**: Currently imported by `src/admin/pages/customers/components/DetailTabs.tsx`

### 4. **utils/stage.ts** (21 lines)
Stage conversion utilities:
- `ORDER_STEPS` - stage order array
- `localToApiStage()` - quality → qc mapping
- `apiStageToLocal()` - safe API → local conversion
- `getStage()` - extract stage from API response

### 5. **utils/format.ts** (12 lines)
Formatting utilities:
- `money()` - en-US number formatting (not ar-SA)
- `errorMessage()` - safe error extraction

### 6. **utils/normalizeOrder.ts** (75 lines)
Order normalization to prevent "Objects are not valid as a React child":
- `text()` - convert any value to safe string
- `customerName()` - extract name from string or object
- `normalizeOrder()` - normalize entire order object

### 7. **hooks/useOrderDetail.ts** (147 lines)
Extracted OrderDetailPage state management:
- Stage override logic (no setState during render)
- Stage change handlers
- Modal state (message, deliver)
- API mutations (notify, deliver, updateStage)
- Preserves all fixes: override cleared on refetch, delivered-only-via-modal

### 8. **hooks/useOrdersPage.ts** (127 lines)
Extracted OrdersPage state management:
- View state (board/table)
- Filters (search, lab, late-only)
- Board state with optimistic updates
- **Fixed**: useEffect with boardQuery.data dependency (not dataUpdatedAt)

## Status

✅ **TypeScript**: Clean (0 errors)  
⚠️ **ESLint**: 1 warning in OrdersPage.tsx (will be fixed in Step B when we update the file)

## Original Files Status

**NOT YET DELETED** (will be removed in Step B after updating imports):
- `orderConstants.ts` - merged into constants.ts
- `orderHelpers.ts` - split into utils/
- `ordersData.ts` - split into types.ts + constants.ts + data/ordersMock.ts

**NOT YET UPDATED** (will be updated in Step B):
- `OrdersPage.tsx` - still uses old imports, needs to use hooks/useOrdersPage
- `OrderDetailPage.tsx` - still uses old imports, needs to use hooks/useOrderDetail
- `components/*` - no changes yet

## External Dependencies

Found 1 external import of mock data:
- `src/admin/pages/customers/components/DetailTabs.tsx` imports `ordersData`
- This renders mock orders in the customer detail tabs
- **Action needed in Step B**: Update import to `data/ordersMock`

## Next: Step B

Will handle:
1. Component reorganization (ui/, list/, detail/, modals/)
2. Update OrdersPage.tsx and OrderDetailPage.tsx to use new hooks
3. Create component barrel exports (index.ts)
4. Delete old files (orderConstants.ts, orderHelpers.ts, ordersData.ts)
5. Update all imports
6. Create orders/index.ts entry point
