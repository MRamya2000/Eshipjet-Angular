
let otherFields = [
    {
        name: "ApproveFreight",
        label: "Approve Freight",
        type: "dropdown",
        options: [{ label: "Yes", value: "Yes" },
        { label: "No", value: "No" }
        ],
        isDisable: true
    },
    {
        name: "FreightApprovalStatus",
        label: "Freight Approval Status",
        type: "dropdown",
        options: [{ label: "Pending", value: "Pending" },
        { label: "Approved", value: "Approved" },
        { label: "Rejected", value: "Rejected" },
        { label: "NA", value: "NA" }
        ],
        isDisable: true
    },
    {
        name: "Reason",
        label: "Reason",
        type: 'textarea',
    }
]

export default otherFields;