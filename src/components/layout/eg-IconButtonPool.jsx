import React, { useState } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { 
  SyncIcon, 
  AddIcon, 
  CreateIcon, 
  EditIcon, 
  SaveIcon, 
  RemoveIcon, 
  UpdateIcon,
  SearchIcon,
  GoToIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  PaymentIcon,
  CollectPaymentIcon
} from "../components/layout/Icons";

export default function IconButtonPool() {
  const [isEditing, setIsEditing] = useState(false);
  const [showSaveButton, setShowSaveButton] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // State to simulate row expansion in the component pool
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  return (
    <div className="flex gap-4 p-4 border rounded bg-background flex-wrap items-center">
      
      {/* 1. Sync Action */}
      <AnimatedIconButton 
        icon={SyncIcon} 
        title="Sync Database"
        animationClass="anim-spin-once"
        className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
        onClick={() => console.log("Syncing...")}
      >
        Sync Data
      </AnimatedIconButton>

      {/* 2. Add Action */}
      <AnimatedIconButton 
        icon={AddIcon} 
        title="Add New Entry"
        variant="secondary"
        className="bg-okBtn hover:bg-okHoverBtn text-black hover:text-white"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => console.log("Opening Add Modal...")}
      >
        Add Item
      </AnimatedIconButton>

      {/* 3. Create Action */}
      <AnimatedIconButton 
        icon={CreateIcon} 
        title="Create Entry"
        variant="default"
        className="bg-okBtn hover:bg-okHoverBtn text-white"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => console.log("Creating new item...")}
      >
        Create
      </AnimatedIconButton>

      {/* 4. Remove Button (Icon-Only) */}
      <AnimatedIconButton
        icon={RemoveIcon}
        title="Remove Entry"
        variant="secondary"
        className="bg-cancelBtn hover:bg-cancelHoverBtn text-black hover:text-white"
        size="icon"
        animationClass="anim-shake"
        animationDuration={300}
        onClick={() => console.log("Opening Remove Modal...")}
        aria-label="Remove Entry"
      />

      {/* 5. Single Edit Action */}
      <AnimatedIconButton 
        icon={EditIcon} 
        title="Edit Entry"
        variant="default"
        className="bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
        animationClass="anim-wiggle"
        animationDuration={400}
        onClick={() => console.log("Editing single item...")}
      >
        Edit
      </AnimatedIconButton>

      {/* 6. Single Save Action */}
      <AnimatedIconButton 
        icon={SaveIcon} 
        title="Save Entry"
        variant="default"
        className="bg-okBtn hover:bg-okHoverBtn text-white"
        animationClass="anim-bounce-click"
        animationDuration={300}
        onClick={() => console.log("Saving single item...")}
      >
        Save
      </AnimatedIconButton>

      {/* 7. Single Update Action */}
      <AnimatedIconButton 
        icon={UpdateIcon} 
        title="Update Entry"
        variant="secondary"
        className="bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"
        animationClass="anim-pop"
        animationDuration={400}
        onClick={() => console.log("Updating single item...")}
      >
        Update
      </AnimatedIconButton>

      {/* 8. Toggle: Edit / Save Data */}
      <AnimatedIconButton 
        icon={isEditing ? SaveIcon : EditIcon} 
        title={isEditing ? "Save Cycle Data" : "Edit Cycle Data"}
        variant="default"
        className={
          isEditing 
            ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
            : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"
        }
        animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
        animationDuration={isEditing ? 300 : 400}
        onClick={() => setIsEditing(!isEditing)}
      >
        {isEditing ? "Save Cycle" : "Edit Cycle"}
      </AnimatedIconButton>

      {/* 9. Toggle: Icon-Only (Remove / Save) */}
      <AnimatedIconButton 
        icon={showSaveButton ? SaveIcon : RemoveIcon} 
        title={showSaveButton ? "Save Item" : "Remove Item"}
        variant={showSaveButton ? "default" : "destructive"}
        className={
          showSaveButton 
            ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
            : "!bg-cancelBtn hover:!bg-cancelHoverBtn text-black hover:text-white"
        }
        size="icon"
        animationClass={showSaveButton ? "anim-bounce-click" : "anim-shake"}
        animationDuration={400}
        onClick={() => setShowSaveButton(!showSaveButton)}
        aria-label={showSaveButton ? "Save" : "Remove"}
      />

      {/* 10. Toggle: Icon-Only (Update / Save) */}
      <AnimatedIconButton 
        icon={isUpdating ? SaveIcon : UpdateIcon} 
        title={isUpdating ? "Save Update" : "Update Item"}
        variant={isUpdating ? "default" : "secondary"}
        className={
          isUpdating 
            ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" 
            : "bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"
        }
        size="icon"
        animationClass={isUpdating ? "anim-bounce-click" : "anim-pop"}
        animationDuration={400}
        onClick={() => setIsUpdating(!isUpdating)}
        aria-label={isUpdating ? "Save" : "Update"}
      />

      {/* 11. Search Icon Button */}
      <AnimatedIconButton 
        icon={SearchIcon} 
        title="Search"
        variant="default"
        className="bg-searchBtn hover:bg-searchHoverBtn text-black"
        size="icon"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => console.log("Opening Search...")}
        aria-label="Search"
      />

      <AnimatedIconButton 
        icon={isSearching ? SyncIcon : SearchIcon} 
        title={isSearching ? "Searching..." : "Search"}
        variant="default"
        className="bg-searchBtn hover:bg-searchHoverBtn text-black"
        animationClass={isSearching ? "anim-spin" : "anim-pop"}
        animationDuration={300}
      />

      {/* 12. Go To Action */}
      <AnimatedIconButton 
        icon={GoToIcon} 
        title="Go to Page"
        variant="default"
        className="bg-blue-600 hover:bg-blue-700 text-white"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => console.log("Navigating...")}
      >
        Go to
      </AnimatedIconButton>

      {/* 13. Expand/Collapse Row Toggle */}
      <AnimatedIconButton 
        icon={isExpanded ? ChevronDownIcon : ChevronRightIcon} 
        title={isExpanded ? "Collapse Row" : "Expand Row"}
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={isExpanded ? "Collapse" : "Expand"}
      />
      
      {/* 14. Make Payment Action */}
      <AnimatedIconButton 
        icon={PaymentIcon} 
        title="Make Payment"
        variant="default"
        className="bg-okBtn hover:bg-okHoverBtn text-white"
        animationClass="anim-pop"
        animationDuration={300}
        onClick={() => console.log("Processing payment...")}
      >
        Make Payment
      </AnimatedIconButton>

      {/* 15. Collect Payment Action */}
      <AnimatedIconButton 
        icon={CollectPaymentIcon} 
        title="Collect Payment"
        variant="default"
        className="bg-cartBtn hover:bg-cartHoverBtn text-white"
        animationClass="anim-bounce-click"
        animationDuration={300}
        onClick={() => console.log("Collecting payment...")}
      >
        Collect Payment
      </AnimatedIconButton>

    </div>
  );
}