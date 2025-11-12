import React from "react";

export default React.memo(function MaintenanceRequestCategory( {} ) {

    const categoryOptions = [
        {id: "appliances", value: "Appliances"},
        {id: "flooring", value: "Flooring"},
        {id: "electrical", value: "Electrical"},
        {id: "lock-key", value: "Locks/Keys"},
        {id: "windows-screens-blinds", value: "Windows/Screens/Blinds"},
        
    ]
    return (
        <fieldset>
            <label htmlFor="maint-req-category">Category</label>
            <select>
                {categoryOptions.map((option) => (
                    <option
                        key={`main-req-cat-option-${option.id}`}
                        id={`main-req-cat-option-${option.id}`}
                        value={option.value}
                    >
                        {option.value}

                    </option>

                ))}

            </select>
            
        </fieldset>
    )
}) 