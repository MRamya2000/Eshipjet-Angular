export const dangerousGoodsMaster = {
    configKey: 'dangerousgoods',
    isFilterAvail: true,
    loadBasedOnLocation: true,
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns: [
      {
        "header": "UN No",
        "fieldName": "UN",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Carrier",
        "fieldName": "Carrier",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Destination",
        "fieldName": "Destination",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Transport Mode",
        "fieldName": "TransportMode",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
    ],
    
    mandatoryColumns: [
      'UN No',
      'Carrier',
      'Transport Mode',   
      'Destination',
    ],
    thumbnailDetails: {
      Title: 'Dangerous Goods',
      buttonName: 'Add Dangerous Goods',
      totalCountLabel: 'Total Dangerous Goods',
      splitBtnOptions:[{name:"importDangerousGoods",label:'Import Dangerous Goods'}]
    },
    requiredMasterFormData: {
        UN: "UN No",
        Carrier: "Carrier",
        TransportMode: "Transport Mode",
        Destination: "Destination",
      },
    formFieldSections: [
      {
        // img: "assets/images/ship.png", label: 'Product', 
        masterFormFields: [
          {
            name: "UN",
            label: 'UN No',
            type: 'text',
            maxLength: '10'
          }, 
          {
            name: "Carrier",
            label: 'Carrier',
            type: "dropdown",
            options:  [
              { "label": "Less Than Truckload (LTL)", "value": "LTL" },
              { "label": "Full Truckload (FTL)", "value": "FTL" },
              { "label": "Parcel", "value": "Parcel" },
              { "label": "FedEx", "value": "FedEx" },
              { "label": "UPS", "value": "UPS" }
            ],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "TransportMode",
            label: 'Transport Mode',
            type: "dropdown",
            options: [
              { "label": "Ground", "value": "Ground" },
              { "label": "Air", "value": "Air" },
              { "label": "Ocean", "value": "Ocean" },
              { "label": "Rail", "value": "Rail" }
            ],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "Destination",
            label: 'Destination',
            type: "dropdown",
            options: [
              { "label": "Domestic", "value": "Domestic" },
              { "label": "International", "value": "International" },
              { "label": "Intermodal", "value": "Intermodal" }
            ],
            optionLabel: "label",
            optionValue: "value",
          }, 
          {
            name: "searchButton",
            type: "search" // This will make the button visible based on the *ngIf condition
          },
          {
            name: "hazardId",
            label: 'Hazard ID',
            type: 'text',
            value:'',
            maxLength: '10',
            
          },
          {
            name: "ergGuideNumber",
            label: 'ERG Guide Number',
            type: 'text',
            maxLength: '10',
            
          },
          {
            name: "hazardClass",
            label: 'Hazard Class',
            type: 'text',
           
          },
          {
            name: "labelsRequired",
            label: 'Labels Required',
            type: 'text',
          
          },
          {
            name: "additionalInfo",
            label: 'Additional Info',
            type: 'text',
           
          },
          {
            name: "packingGroup",
            label: 'Packing Group',
            type: 'text',
            
          },
          {
            name: "passengerCargoMaxNetQty",
            label: 'Passenger & Cargo Max Net Qty',
            type: 'text',
           
          },
        ]
      }],
    popupAddFormHeader: "Add Dangerous Goods",
    popupEditFormHeader: "Update Dangerous Goods",
    popupViewFormHeader: "View Dangerous Goods",
    pageTitle: 'Dangerous Goods',
  }