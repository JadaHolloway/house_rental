import React from "react"

export default React.memo(function MaintenanceRequestLocation( {} ) {

    const locationOptions = [
        {id: "unit", value: "Unit"},
        {id: "bathroom", value: "Bathroom"},
        {id: "kitchen", value: "Kitchen"},
        {id: "living-room", value: "Living Room"},
        {id: "laundry-room", value: "Laundry Room"},


    ]
    return (
        <fieldset>
            <label htmlFor="maint-req-location">Location</label>
            <select>
                {locationOptions.map((option) => (
                    <option
                        key={`main-req-loc-option-${option.id}`}
                        id={`main-req-loc-option-${option.id}`}
                        value={option.value}
                    >
                        {option.value}

                    </option>

                ))}

            </select>

        </fieldset>
    )
})