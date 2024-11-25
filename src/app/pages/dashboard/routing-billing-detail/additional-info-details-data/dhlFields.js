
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
    name: "DryIce_value",
    label: "Dry Ice Value",
    type: "text",
    cls: "check-container",
  },
  {
    name: "DryIce_units",
    label: "Dry Ice Units",
    type: "dropdown",
    cls: "check-container",
    options: [ { label: "Select", value: "" },
      { label: "LBS", value: "LBS" },
      { label: "KGS", value: "KGS" }]
  },
];

export default dhlFields;