import countries,{currency} from "./commonData";

let signatureOption = [
    { label: "NO SIGNATURE REQUIRED", value: "NoSignatureRequired" },
    { label: "Indirect", value: "Indirect" },
    { label: "Direct", value: "Direct" },
    { label: "Adult", value: "NoSignatureRequired" },
    { label: "Service Default", value: "Service Default" },
  ],
  miscOptions = [
    { label: "LiftGate Pickup", value: "LiftGatePickup" },
    { label: "Limited Access Pickup", value: "LimitedAccessPickup" },
    { label: "LiftGate Delivery", value: "LiftGateDelivery" },
    { label: "Limited Access Delivery", value: "LimitedAccessDelivery" },
    { label: "Pharmacy Delivery", value: "PharmacyDelivery" },
    { label: "Call Before Delivery", value: "CallBeforeDelivery" },
  ],
  indicia = [
    { label: "Media Mail", value: "MediaMail" },
    { label: "Parcel Select", value: "ParcelSelect" },
    { label: "Presorted Bound Printed", value: "PresortedBoundPrinted" },
    { label: "Presorted Standard", value: "PresortedStandard" },
    { label: "Parcel Return", value: "ParcelReturn" },
  ],
  ancillaryEndorsement = [
    { label: "Address Correction", value: "AddressCorrection" },
    {
      label: "Carrier Leave If No Response",
      value: "CarrierLeaveIfNoResponse",
    },
    { label: "Change Service", value: "ChangeService" },
    { label: "Forwarding Service", value: "ForwardingService" },
    { label: "Return Service", value: "ReturnService" },
  ],
  lithiumBatteries = [{ label: "Lithium", value: "Lithium" }];

let fedExFields = [
  {
    name: "signatureOption",
    label: "Signature Option",
    type: "dropdown",
    cls: "",
    options: signatureOption || [],
  },
  {
    name: "miscOptions",
    label: "Misc Options",
    type: "dropdown",
    cls: "",
    options: miscOptions || [],
  },
  {
    name: "indicia",
    label: "Indicia",
    type: "dropdown",
    cls: "",
    options: indicia || [],
  },
  {
    name: "ancillaryEndorsement",
    label: "Ancillary Endorsement",
    type: "dropdown",
    cls: "",
    options: ancillaryEndorsement || [],
  },
  {
    name: "lithiumBatteries",
    label: "Lithium Batteries",
    type: "dropdown",
    cls: "",
    options: lithiumBatteries || [],
  },
  {
    name: "dryIce",
    label: "Dry Ice",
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
    name: "handlingCost",
    label: "Handling Cost",
    type: "text",
    cls: "",
  },
  {
    name: "freightCharge",
    label: "Freight Charge",
    type: "text",
    cls: "",
  },
  {
    name: "taxes",
    label: "Taxes or Misc Charges",
    type: "text",
    cls: "",
  },
  {
    name: "packingCost",
    label: "Packing Cost",
    type: "text",
    cls: "",
  },
  {
    name: "homeDelivery",
    label: "Home Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "homeDeliveryDate",
    label: "Home Delivery Date",
    type: "date",
    cls: "",
  },
  {
    name: "saturdayPickup",
    label: "Saturday Pickup",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "saturdayDelivery",
    label: "Saturday Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "residentialDelivery",
    label: "Residential Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "InsideDelivery",
    label: "Inside Delivery",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "insidePickup",
    label: "Inside Pickup",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "alcohol",
    label: "Alcohol",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "dryIceOnly",
    label: "Dry Ice Only",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "cod",
    label: "COD",
    type: "checkbox",
    cls: "check-container",
    action: true,
    actionCls: "icon-cls",
    formContainerRequirements :{
      containerNames:["COD","COD Address"],
      cls:"nestedContainer-cls"
    },
    popupTitle: "COD Information",
    popupCls: "codPopUp",
    popupFields:[[
      {
        label: "Amount",
        name: "Amount",
        type: "text",
        value: "",
        mandatory:true
      },{
        label: "Add Freight Charges",
        name: "AddFreightCharges",
        type: "text",
        value: "",
      },{
        label: "Transportation Charges",
        name: "TransportationCharges",
        type: "dropdown",
        value: "",
        options:[
          {label:"Cold SubCharge",value:"ColdSubCharge"},
          {label:"Net Charge",value:"NetCharge"},
          {label:"Net Frieght",value:"Net Frieght"},
          {label:"Total Customer Charge",value:"Total Customer Charge"}
        ]
      },{
        label: "Collection Type",
        name: "Collection Type",
        type: "dropdown",
        value: "",
        options:[
          {label:"Any",value:"Any"},
          {label:"Guarenteed Funds",value:"GuarenteedFunds"},
          {label:"Cash",value:"Cash"}
        ]
      }
    ],
      [
        {
          label: "Contact Name",
          name: "ContactName",
          type: "text",
          value: "",
          mandatory:true
        },
        {
          label: "Company Name",
          name: "CompanyName",
          type: "text",
          value: "",
        },
        
        {
          label: "Address Line 1",
          name: "AddressLine1",
          type: "text",
          value: "",
          mandatory:true
        },{
          label: "Address Line 2",
          name: "AddressLine2",
          type: "text",
          value: "",
        },
        {
          label: "State / Province",
          name: "State",
          type: "dropdown",
          value: "",
          cls: "equalTwo",
          mandatory:true,
          options:[],
        },
        {
          label: "City",
          name: "City",
          type: "text",
          value: "",
          cls: "equalTwo",
          mandatory:true
        },
        {
          label: "Zip / Postal Code",
          name: "PostalCode",
          type: "text",
          value: "",
          cls: "equalTwo",
          mandatory:true
        },
        {
          label: "Country",
          name: "Country",
          type: "dropdown",
          value: "",
          options:countries,
          mandatory:true
        },
        {
          label: "Phone No",
          name: "PhoneNo",
          type: "text",
          value: "",
        },
        {
          label: "Currency",
          name: "Currency",
          type: "dropdown",
          value: "",
          options:currency,
          cls: "equalTwo",
        }
        
        
      ]
    ]
  },
  {
    name: "brokerSelect",
    label: "Broker Select",
    type: "checkbox",
    cls: "check-container",
    action: true,
    actionCls: "icon-cls",
    popupTitle: "Broker Information",
    popupCls: "brokerPopUp",
    itemCls: "brokerInfo-item-cls",
    popupFields: [[
      {
        label: "ID",
        name: "ID",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Contact Name",
        name: "ContactName",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Company Name",
        name: "CompanyName",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      
      {
        label: "Address Line 1",
        name: "AddressLine1",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Address Line 2",
        name: "AddressLine2",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "State / ZIP Code",
        name: "State",
        type: "text",
        value: "",
        cls: "brokerInfo-doubleitem-cls",
      },
      {
        label: "City",
        name: "City",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Zip / Postal Code",
        name: "ZIPCode",
        type: "text",
        value: "",
        cls: "brokerInfo-doubleitem-cls",
      },
      {
        label: "Country",
        name: "CountryCode",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Phone No",
        name: "PhoneNo",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Email",
        name: "EmailAddress",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Fax No",
        name: "FaxNumber",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Tin Number",
        name: "TinNumber",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Account No",
        name: "AccountNumber",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      {
        label: "Pager No",
        name: "PagerNumber",
        type: "text",
        value: "",
        cls: "brokerInfo-item-cls",
      },
      
      
      {
        label: "Broker Type",
        name: "BrokerType",
        type: "dropdown",
        value: "",
        cls: "brokerInfo-item-cls",
        options: [
          {label:"Import",value:"import"},
          {label:"Export",value:"export"}
        ],
      },

      {
        label: "Clearence Brokerage",
        name: "ClearenceBrokerage",
        type: "dropdown",
        value: "",
        cls: "brokerInfo-item-cls",
        options: [
          {label:"Broker Inclusive",value:"BrokerInclusive"},
          {label:"Broker_Inclusive_Non_Resident",value:"Broker_Inclusive_Non_Resident"},
          {label:"Broker_Select",value:"Broker_Select"},
          {label:"Broker_Select_Non_Resident",value:"Broker_Select_Non_Resident"},
          {label:"Broker_Unassigned",value:"Broker_Unassigned"}
        ],
      },
      {
        label: " Tin Type",
        name: "TinType",
        type: "dropdown",
        value: "",
        cls: "brokerInfo-item-cls",
        options: [
          {label:"Personal_State",value:"Personal_State"},
          {label:"Personal_National",value:"Personal_National"},
          {label:"Business_Union",value:"Business_Union"},
          {label:"Business_State",value:"Business_State"}
        ],
      },{}
    ]],
  },
  {
    name: "holdAtLocation",
    label: "Hold at location",
    type: "checkbox",
    cls: "check-container",
    action: true,
    actionCls: "icon-cls",
    popupTitle: "Hold Location Information",
    popupCls: "holdlocPopUp",
    popupFields: [
      [
        {
          label: "Contact Name",
          type: "text",
          value: "",
          name: "contactName",
        },
      {
        label: "Company Name",
        name: "companyName",
        type: "text",
        value: "",
      },
      
      {
        label: "Address Line 1",
        type: "text",
        value: "",
        name: "addressLineOne",
      },
      {
        label: "Address Line 2",
        type: "text",
        value: "",
        name: "addressLineTwo",
      },
      {
        label: "State / Province",
        type: "text",
        value: "",
        name: "state",
        cls: "equalTwo",
      },
      {
        label: "City",
        type: "text",
        value: "",
        name: "city",
      },
      {
        label: "Zip / Postal Code",
        type: "text",
        value: "",
        name: "zipCode",
      },
      {
        label: "Country",
        type: "text",
        value: "",
        name: "country",
        cls: "equalTwo",
      },
      {
        label: "Phone No",
        type: "text",
        value: "",
        name: "phoneNo",
      }
    ]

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
            cls:"ps-0 pe-2",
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
            cls: "px-2",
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
            cls: "px-2",
            parentName:"returnLabel"
          },
          {
            label: "Address Line 2",
            type: "text",
            value: "",
            name: "ADDRESS_LINE2",
            cls: "pr-2",
            parentName:"returnLabel"
          },
          {
            label: "Address Line 3",
            type: "text",
            value: "",
            name: "ADDRESS_LINE3",
            cls: "px-2",
            parentName:"returnLabel" 
          },
          {
            label: "Country",
            type: "text",
            value: "",
            name: "COUNTRY",
            cls: "equalTwo",
            parentName:"returnLabel"
          },
          {
            label: "State / Province",
            type: "text",
            value: "",
            name: "STATE",
            cls: "equalTwo pr-2",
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
            label: "Zip / Postal Code",
            type: "text",
            value: "",
            name: "ZIPCODE",
            cls: "pr-2",
            parentName:"returnLabel"
          }

        ]
      }
    ],
  },
  {
    name: "emailNotifications",
    label: "Email Notifications",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "shipAlertEmail",
    label: "Ship Alert Email",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "thirdPartyConsignee",
    label: "Third Party Consignee",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "fedexOneRate",
    label: "Fedex One Rate",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "exceptionNotifications",
    label: "Exception Notifications",
    type: "checkbox",
    cls: "check-container",
  },
  {
    name: "deliveryNotifications",
    label: "Delivery Notifications",
    type: "checkbox",
    cls: "check-container",
  },
];
export const fedExRequirePopupfields = {
  returnLabel: {
  CONTACT:'Contact',
  PHONE:'Phone No',
  ZIPCODE:'Zip code',
  CITY:'City',
  STATE:'State / Province',
  COUNTRY:'Country',
  ADDRESS_LINE1:'Address Line 1',
  COMPANY:'Company'
}
}
export const FedExPopupFieldActionItems={
  returnLabel:{
    // CONTACT:'',
    // COMPANY:'',
    // ADDRESS_LINE1:'',
    // COUNTRY:"",
    // STATE:"",
    // CITY:"",
    // ZIPCODE:'',
    // PHONE:"",
  },
  holdAtLocation:{},
  brokerSelect:{},
  cod:{}
}
export default fedExFields;
// addressLineOne,addressLineTwo,addressLineThree,country,state,city,zipCode,phoneNo