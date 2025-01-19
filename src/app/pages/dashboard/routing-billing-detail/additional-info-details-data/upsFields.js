
import {currency} from "./commonData";
let signType = [
     
    { label: "Delivery Confirmation", value: "DeliveryConfirmation" },
    { label: "Signature Required", value: "SignatureRequired" },
    { label: "Adult Signature Required", value: "AdultSignatureRequired" },
    { label: "No Signature Required", value: "NoSignatureRequired" },
  ],
  endorsement = [
     
    { label: "Return Service Requested", value: "ReturnServiceRequested" },
    { label: "Forward Service Requested", value: "ForwardServiceRequested" },
    { label: "Address Service Requested", value: "AddressServiceRequested" },
    { label: "Change Service Requested", value: "ChangeServiceRequested" },
    {
      label: "Carrier - Leave If No Response",
      value: "Carrier-LeaveIfNoResponse",
    },
  ],
  codFundCode = [
     
    { label: "Cashier's Check", value: "Cashier'sCheck" },
    { label: "Personal Check", value: "PersonalCheck" },
  ],
  returnShipType = [
     
    { label: "UPS Print and Mail", value: "UPSPrintandMail" },
    { label: "UPS Return 1-Attempt", value: "UPSReturn1-Attempt" },
    { label: "UPS Return 3-Attempt", value: "UPSReturn3-Attempt" },
    { label: "UPS Electronic Return Label", value: "UPSElectronicReturnLabel" },
    { label: "UPS Print and Return Label", value: "UPSPrintandReturnLabel" },
  ],
  miscOptions = [
    { label: "Drop Of At Facility", value: "DropOfAtFacility" },
    { label: "Lift Gate Pickup", value: "LiftGatePickup" },
    { label: "Lift Gate Delivery", value: "LiftGateDelivery" },
  ];



let upsFields = [
  {
    name: "discountRebate",
    label: "Discount/Rebate",
    type: "text",
    cls: "",
  },
  {
    name: "SignatureType",
    label: "Signature Type",
    type: "dropdown",
    options: signType || [],
    cls: "",
  },
  {
    name: "declaredAmount",
    label: "Declared Amount",
    type: "text",
    cls: "",
  },
  {
    name: "declaredCurrency",
    label: "Currency",
    type: "dropdown",
    options: currency ||  [],
    cls: "",
  },
  {
    name: "codFundsCode",
    label: "COD Funds Code",
    type: "dropdown",
    options: codFundCode||  [],
    cls: "",
  },
  {
    name: "codAmount",
    label: "COD Amount",
    type: "text",
    cls: "",
  },
  {
    name: "codCurrency",
    label: "Currency",
    type: "dropdown",
    options: currency || [],
    cls: "",
  },
  {
    name: "returnShipmentType",
    label: "Return Shipment Type",
    type: "dropdown",
    options: returnShipType || [],
    cls: "",
  },
  {
    name: "returnServiceName",
    label: "Return Service Name",
    type: "dropdown",
    options: [],
    cls: "",
  },
  {
    name: "miscOptions",
    label: "Misc Options",
    type: "dropdown",
    options: miscOptions || [],
    cls: "",
  },
  {
    name: "Endorsement",
    label: "Endorsement",
    type: "dropdown",
    options: endorsement || [],
    cls: "",
  },
  {
    name: "freightCharge",
    label: "Freight Charge",
    type: "text",
    cls: "",
  },
  {
    name: "insuranceCharge",
    label: "Insurance Charge",
    type: "text",
    cls: "",
  },
  {
    name: "otherCharges",
    label: "Other Charges",
    type: "text",
    cls: "",
  },
  {
    name: "otherChargesDescription",
    label: "Other Charges Description",
    type: "text",
    cls: "",
  },
  {
    name: "emailNotification",
    label: "Email Notification",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "exceptionNotification",
    label: "Exception Notification",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "deliveryNotification",
    label: "Delivery Notification",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "SaturdayDelivery",
    label: "Saturday Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "SaturdayPickup",
    label: "Saturday Pickup",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "residentialFlag",
    label: "Residential Flag",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "largePackageIndicator",
    label: "Large Package Indicator",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "holdAtLocation",
    label: "Hold at location",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "HoldForPickup",
    label: "Hold For Pickup",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "NeutralDelivery",
    label: "Neutral Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "returnShipmentOnly",
    label: "Return Shipment Only",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "COD",
    label: "COD",
    type: "checkbox",
    cls: "check-container",
    action: true,
    actionCls: "icon-cls",
    popupTitle: "COD Information",
    popupCls: "codPopUp",
    popupFields: [
      {
        label: "Contact Info",
        labelIcon: "assets/images/ph_address-book-bold.png",
        fields: [
          {
            label: "Amount",
            name: "Amount",
            type: "text",
            value: "",
            mandatory: false,
            parentName: "COD",
            cls:"total-width"
          },
          {
            label: "Add Freight Charges",
            name: "AddFreightCharges",
            type: "text",
            value: "",
            parentName: "COD",
            cls:"total-width"
          },
          {
            label: "Transportation Charges",
            name: "TransportationCharges",
            type: "dropdown",
            value: "",
            options: [
              { label: "Cold SubCharge", value: "ColdSubCharge" },
              { label: "Net Charge", value: "NetCharge" },
              { label: "Net Frieght", value: "Net Frieght" },
              {
                label: "Total Customer Charge",
                value: "Total Customer Charge",
              },
            ],
            parentName: "COD",
            cls:"total-width"
          },
          {
            label: "Collection Type",
            name: "CollectionType",
            type: "dropdown",
            value: "",
            options: [
              { label: "Any", value: "Any" },
              { label: "GUARANTEED FUNDS", value: "GUARANTEED_FUNDS" },
              { label: "COMPANY CHECK", value: "COMPANY_CHECK" },
              { label: "PERSONAL CHECK", value: "PERSONAL_CHECK" },
            ],
            parentName: "COD",
            cls:"total-width"
          },
        ],
      },
      // {
      //   label: "Contact Info",
      //   labelIcon: "assets/images/ph_address-book-bold.png",
      //   fields: [
      //     {
      //       label: "Contact Name",
      //       name: "CONTACT",
      //       type: "text",
      //       value: "",
      //       mandatory: false,
      //       parentName: "COD",
      //     },
      //     {
      //       label: "Company Name",
      //       name: "CompanyName",
      //       type: "text",
      //       value: "",
      //       parentName: "COD",
      //     },

      //     {
      //       label: "Address Line 1",
      //       name: "AddressLine1",
      //       type: "text",
      //       value: "",
      //       mandatory: false,
      //       parentName: "COD",
      //     },
      //     {
      //       label: "Address Line 2",
      //       name: "AddressLine2",
      //       type: "text",
      //       value: "",
      //       parentName: "COD",
      //     },
      //     {
      //       label: "City",
      //       name: "City",
      //       type: "text",
      //       value: "",
      //       cls: "equalTwo",
      //       mandatory: false,
      //       parentName: "COD",
      //     },
      //     {
      //       label: "State / Province",
      //       name: "State",
      //       type: "dropdown",
      //       value: "",
      //       cls: "equalTwo",
      //       mandatory: false,
      //       options: [],
      //       parentName: "COD",
      //     },
          
      //     {
      //       label: "Zip / Postal Code",
      //       name: "PostalCode",
      //       type: "text",
      //       value: "",
      //       cls: "equalTwo",
      //       mandatory: false,
      //       parentName: "COD",
      //     },
      //     {
      //       label: "Country",
      //       name: "Country",
      //       type: "dropdown",
      //       value: "",
      //       options: countries,
      //       mandatory: false,
      //       parentName: "COD",
      //       cls: "equalTwo",

      //     },
      //     {
      //       label: "Phone No",
      //       name: "PhoneNo",
      //       type: "text",
      //       value: "",
      //       parentName: "COD",
      //     },
      //     {
      //       label: "Currency",
      //       name: "Currency",
      //       type: "dropdown",
      //       value: "",
      //       options: currency,
      //       parentName: "COD",
      //     },
      //   ],
      // },
    ],
  },
  {
    name: "returnLabel",
    label: "Return Label",
    type: "checkbox",
    cls: "check-container",
    action: true,
    actionCls: "icon-cls",
    popupTitle: "Return Address Information",
    popupCls: "returnLablePopUp",
    popupFields: [
      {label: "Contact Info",
        labelIcon:"assets/images/ph_address-book-bold.png",
        fields:[
          {
            label: "Contact Name",
            type: "text",
            value: "",
            name: "CONTACT",
            cls: "px-2",
            parentName:"returnLabel"
          },
            {
            label: "Company Name",
            name: "COMPANY",
            type: "text",
            value: "",
            cls:"ps-0 pe-0",
            parentName:"returnLabel"
          },
          {
            label: "Email",
            type: "text",
            value: "",
            name: "EMAIL",
            cls: "pr-2",
            parentName:"returnLabel"
          },{
            label: "Phone No",
            type: "text",
            value: "",
            name: "PHONE",
            cls: "ps-2 pe-0",
            parentName:"returnLabel"
          }

        ]
      },
      {
        label: "Address Info",
        labelIcon:"assets/images/ph_address-book-bold.png",
        fields:[
          {
            label: "Address Line 1",
            type: "text",
            value: "",
            name: "ADDRESS_LINE1",
            cls: "AdressLine",
            parentName:"returnLabel"
          },
          {
            label: "Address Line 2",
            type: "text",
            value: "",
            name: "ADDRESS_LINE2",
            cls: "AdressLine",
            parentName:"returnLabel"
          },
          {
            label: "Address Line 3",
            type: "text",
            value: "",
            name: "ADDRESS_LINE3",
            cls: "AdressLine",
            parentName:"returnLabel" 
          },
          {
            label: "City",
            type: "text",
            value: "",
            name: "CITY",
            cls: "px-2",
            parentName:"returnLabel"
          },
          {
            label: "State / Province",
            type: "text",
            value: "",
            name: "STATE",
            cls: "equalTwo",
            parentName:"returnLabel"
          },
          {
            label: "Zip / Postal Code",
            type: "text",
            value: "",
            name: "ZIPCODE",
            cls: "pr-2",
            parentName:"returnLabel"
          },
          {
            label: "Country",
            type: "text",
            value: "",
            name: "COUNTRY",
            cls: "equalTwo",
            parentName:"returnLabel"
          }
        ]
      }
    ],
  },
];
export const UPSPopupFieldActionItems={
  returnLabel: {
    CONTACT: "Contact",
    PHONE: "Phone No",
    ZIPCODE: "Zip code",
    CITY: "City",
    STATE: "State / Province",
    COUNTRY: "Country",
    ADDRESS_LINE1: "Address Line 1",
    COMPANY: "Company",
  }
}
 export default upsFields;