
let otherFields = [
    {   
        name: "Approve Freight",
        label: "Approve Freight",
        type: "dropdown",
        options: [ { label: "Yes", value: "Yes" },
            { label: "No", value: "No" }
        ]
    },
    {
        name: "Freight Approval Status",
        label: "Freight Approval Status",
        type: "dropdown",
        options: [ { label: "Pending", value: "Pending" },
            { label: "Approved", value: "Approved" }
        ]
    },
    {
        name: "Reason",
        label: "Reason",
        type: 'textarea',
    }
]

export default otherFields;