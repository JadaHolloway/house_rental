import React from "react";

export default React.memo(function Priority( {} ) {

    const priorityOptions = [
        {id: "emergency", value: "Emergency"},
        {id: "high", value: "High"},
        {id: "medium", value: "Medium"},
        {id: "low", value: "Low"}
    ]


    return (

        <fieldset className="row">
            <label htmlFor="maintenance-req-priority">Priority</label>
            <select id="maintenance-req-priority">
                {priorityOptions.map((option) => (
                    <option 
                        key={`main-req-${option.id}`}
                        id={`main-req-${option.id}`}
                        value={option.value}
                    >
                        {option.value}


                    </option>
                ))}
            </select>

        </fieldset>
    )
})