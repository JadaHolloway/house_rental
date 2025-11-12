import React from "react";

export default React.memo(function MaintenanceRequestEnterancePerm( {} ) {

    const yesNoOptions = [
        {id: "yes", value: "Yes"},
        {id: "no", value: "No"},
    ]
    return (
        <fieldset>
            <label htmlFor="maint-req-entrance-perm">Category</label>
            <select>
                {yesNoOptions.map((option) => (
                    <option
                        key={`main-req-ent-perm-option-${option.id}`}
                        id={`main-req-ent-perm-option-${option.id}`}
                        value={option.value}
                    >
                        {option.value}

                    </option>

                ))}

            </select>
            
        </fieldset>
    )
}) 