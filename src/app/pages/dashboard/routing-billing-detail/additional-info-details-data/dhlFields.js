
let dhlFields = [
  {
    name: "GoGreenPlus",
    label: "Go Green Plus",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "NeutralDelivery",
    label: "Neutral Delivery Service",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "Insurance",
    label: "Insurance",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "PaperlessInvoice",
    label: "Paperless Invoice",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "DryIce",
    label: "Dry Ice",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "ResidentialDelivery",
    label: "Residential Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "DryIce_value",
    label: "Dry Ice Value",
    type: "text",
  },
  {
    name: "DryIce_units",
    label: "Dry Ice Units",
    type: "dropdown",
    options: [ { label: "Select", value: "" },
      { label: "LBS", value: "LBS" },
      { label: "KGS", value: "KGS" }]
  },
  {
    name: "Signature_optionType",
    label: "Signature Option Type",
    type: "dropdown",
    options: [ { label: "Select", value: "" },
      { label: "ADULT", value: "ADULT" },
      { label: "DIRECT", value: "DIRECT" },
      { label: "NO_SIGNATURE", value: "NO_SIGNATURE" }
    ]
  },
];

export default dhlFields;