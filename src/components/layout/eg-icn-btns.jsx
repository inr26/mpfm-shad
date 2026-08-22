import React, { useState } from "react";
import { AnimatedIconButton } from "../components/layout/AnimatedIconButton";
import { SyncIcon, AddIcon, EditIcon, SaveIcon, RemoveIcon } from "../components/layout/Icons";

export default function Inventory() {
    const [isEditing, setIsEditing] = useState(false);
    const [showSaveButton, setShowSaveButton] = useState(false);

    return (
        <div className="flex gap-4 p-4 border rounded bg-background">
            
            {/* Standard Sync Action */}
            <AnimatedIconButton 
                icon={SyncIcon} 
                title="Sync Database"
                animationClass="anim-spin-once"
                onClick={() => console.log("Syncing...")}
            >
                Sync Data
            </AnimatedIconButton>

            {/* Standard Add Action */}
            <AnimatedIconButton 
                icon={AddIcon} 
                title="Add New Entry"
                variant="secondary"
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
                onClick={() => console.log("Opening Add Modal...")}
                >
            </AnimatedIconButton>

            {/* Toggle: Edit / Save Data */}
            <AnimatedIconButton 
                icon={isEditing ? SaveIcon : EditIcon} 
                title={isEditing ? 'Save Cycle Data' : 'Edit Cycle Data'}
                variant={isEditing ? "default" : "outline"}
                animationClass={isEditing ? "anim-bounce-click" : "anim-wiggle"}
                animationDuration={isEditing ? 300 : 400}
                onClick={() => setIsEditing(!isEditing)}
            >
                {/* FIXED: Swapped 'Edit Cycle' and 'Save Cycle' to match the icon logic */}
                {isEditing ? 'Save Cycle' : 'Edit Cycle'}
            </AnimatedIconButton>

            {/* Toggle: Icon-Only (Remove / Save) */}
            <AnimatedIconButton 
                // FIXED: Now shows RemoveIcon when false (initial), SaveIcon when true
                icon={showSaveButton ? SaveIcon : RemoveIcon} 
                title={showSaveButton ? 'Save Item' : 'Remove Item'}
                variant={showSaveButton ? "default" : "destructive"}
                size="icon"
                animationClass={showSaveButton ? "anim-bounce-click" : "anim-shake"}
                animationDuration={400}
                onClick={() => setShowSaveButton(!showSaveButton)}
                aria-label={showSaveButton ? 'Save' : 'Remove'}
            />
            
        </div>
    );
}