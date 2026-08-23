import React, { useState } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
// 1. Added UpdateIcon to the imports
import { SyncIcon, AddIcon, EditIcon, SaveIcon, RemoveIcon, UpdateIcon } from "../components/layout/Icons";

export default function IconButtonPool () {
    const [isEditing, setIsEditing] = useState(false);
    const [showSaveButton, setShowSaveButton] = useState(false);
    // 2. Add state for the new Update toggle
    const [isUpdating, setIsUpdating] = useState(false);

    return (
        <div className="flex gap-4 p-4 border rounded bg-background">
            
            {/* Standard Sync Action */}
            <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database"
                animationClass="anim-spin-once"
                className="bg-icnSyncBtn hover:bg-icnSyncHoverBtn hover:text-white"
                onClick={() => console.log("Syncing...")}
            >
                Sync Data
            </AnimatedIconButton>

            {/* Standard Add Action */}
            <AnimatedIconButton 
                icon={AddIcon} 
                title="Add New Entry"
                variant="secondary"
                className="bg-icnAddBtn hover:bg-icnAddHoverBtn text-black hover:text-white"
                animationClass="anim-pop"
                animationDuration={300}
                onClick={() => console.log("Opening Add Modal...")}
            >
                Add Item
            </AnimatedIconButton>

            {/* Remove Button */}
            <AnimatedIconButton
                icon={RemoveIcon}
                title="Remove Entry"
                variant="secondary"
                animationClass="anim-shake"
                animationDuration={300}
                onClick={() => console.log("Opening Remove Modal...")}
                >
            </AnimatedIconButton>

            {/* Toggle: Edit / Save Data */}
            <AnimatedIconButton 
                icon={isEditing ? SaveIcon : EditIcon} 
                title={isEditing ? 'Save Cycle Data' : 'Edit Cycle Data'}
                variant={isEditing ? "default" : "default"}
                className={isEditing ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnEditBtn hover:bg-icnEditHoverBtn hover:text-white"}
                animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                animationDuration={isEditing ? 300 : 400}
                onClick={() => setIsEditing(!isEditing)}
            >
                {isEditing ? 'Save Cycle' : 'Edit Cycle'}
            </AnimatedIconButton>

            {/* Toggle: Icon-Only (Remove / Save) */}
            <AnimatedIconButton 
                icon={showSaveButton ? SaveIcon : RemoveIcon} 
                title={showSaveButton ? 'Save Item' : 'Remove Item'}
                variant={showSaveButton ? "default" : "destructive"}
                size="icon"
                animationClass={showSaveButton ? "anim-bounce-click" : "anim-shake"}
                animationDuration={400}
                onClick={() => setShowSaveButton(!showSaveButton)}
                aria-label={showSaveButton ? 'Save' : 'Remove'}
            />

            {/* 3. NEW Toggle: Icon-Only (Update / Save) */}
            <AnimatedIconButton 
                icon={isUpdating ? SaveIcon : UpdateIcon} 
                title={isUpdating ? 'Save Update' : 'Update Item'}
                variant={isUpdating ? "default" : "secondary"}
                className={isUpdating ? "bg-okBtn hover:bg-okHoverBtn hover:text-white" : "bg-icnUpdateBtn hover:bg-icnUpdateHoverBtn hover:text-white"}
                size="icon"
                animationClass={isUpdating ? "anim-bounce-click" : "anim-pop"}
                animationDuration={400}
                onClick={() => setIsUpdating(!isUpdating)}
                aria-label={isUpdating ? 'Save' : 'Update'}
            />
            
        </div>
    );
}