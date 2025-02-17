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
        "editable": true,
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
      {
        "header": "Hazard Class",
        "fieldName": "HazardClass",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Labels Required",
        "fieldName": "LabelsRequired",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Additional Info",
        "fieldName": "AdditionalInfo",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Packing Group",
        "fieldName": "PackingGroup",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Passenger & Cargo Max Net Qty",
        "fieldName": "PassengerCargoMaxNetQty",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Proper Shipping Name",
        "fieldName": "Description",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Canada Permitted",
        "fieldName": "CanadaPermitted",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Cargo Aircraft Only Quantity",
        "fieldName": "CargoAircraftOnlyQuantity",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Cargo Aircraft Only Unit of Measure",
        "fieldName": "CargoAircraftOnlyUnitOfMeasure",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Do Not Print PSN Reference Only",
        "fieldName": "DoNotPrintPsnReferenceOnly",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Excepted Quantity Code",
        "fieldName": "ExceptedQuantityCode",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Exemption Required",
        "fieldName": "ExemptionRequired",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Forbidden",
        "fieldName": "Forbidden",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Limited Quantity Max Net Qty Per Package",
        "fieldName": "LtdQtyMaxNetQtyPerPackage",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Limited Quantity Packing Instructions",
        "fieldName": "LtdQtyPackingInstructions",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Limited Quantity",
        "fieldName": "LtdQtyQuantity",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Limited Quantity Unit of Measure",
        "fieldName": "LtdQtyUnitOfMeasure",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Packaging Exceptions",
        "fieldName": "PackagingExceptions",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Packaging Non-Bulk",
        "fieldName": "PackagingNonBulk",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Passenger & Cargo Aircraft Packing Instructions",
        "fieldName": "PassengerCargoAircraftPackingInstructions",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Passenger & Cargo Aircraft Quantity",
        "fieldName": "PassengerCargoAircraftQuantity",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Passenger & Cargo Aircraft Unit of Measure",
        "fieldName": "PassengerCargoAircraftUnitOfMeasure",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Technical Info Flag",
        "fieldName": "TechInfoFlag",
        "fieldType": "Textbox",
        "editable": true,
        "visible": true,
        "datatype": "string"
      }
    ],
    
    mandatoryColumns: [
      'UN No',
      'Carrier',
      'Transport Mode',
      'Destination',
      'Hazard ID',
      'ERG Guide Number',
      'Hazard Class',
      'Labels Required',
      'Limited Quantity Max Net Qty Per Package',
      'Limited Quantity Packing Instructions',
      'Limited Quantity',
      'Limited Quantity Unit of Measure',
      'Packaging Exceptions',
      'Packaging Non-Bulk',
      'Passenger & Cargo Aircraft Packing Instructions',
      'Passenger & Cargo Aircraft Quantity',
      'Passenger & Cargo Aircraft Unit of Measure',
      'Technical Info Flag'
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
      HazardId: "Hazard Id",
      ErgGuideNumber: "ERG Guide Number",
      HazardClass: "Hazard Class",
      LabelsRequired: "Labels Required", 
      PackingGroup: "Packing Group",
      PassengerCargoMaxNetQty: "Passenger & Cargo Max Net Qty",
      Description: "Proper Shipping Name",
      CanadaPermitted: "Canada Permitted",
      Forbidden: "Forbidden",
      LtdQtyQuantity: "Limited Quantity",
      TechInfoFlag: "Technical Info Flag"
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
              {label: 'Less Than Truckload (LTL)', value: 'LTL'},
              { label: "Full Truckload (FTL)", value: "FTL" },
              { label: "Parcel", value: "Parcel" },
              { label: "FedEx", value: "FedEx" },
              { label: "UPS", value: "UPS" }
            ],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "TransportMode",
            label: 'Transport Mode',
            type: "dropdown",
            options: [
              { label: "Ground", value: "Ground" },
              { label: "Air", value: "Air" },
              { label: "Ocean", value: "Ocean" },
              { label: "Rail", value: "Rail" }
            ],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "Destination",
            label: 'Destination',
            type: "dropdown",
            options: [
              { label: "Domestic", value: "Domestic" },
              { label: "International", value: "International" },
              { label: "Intermodal", value: "Intermodal" }
            ],
            optionLabel: "label",
            optionValue: "value",
          }, 
          {
            name: "searchButton",
            type: "search" // This will make the button visible based on the *ngIf condition
          },
          {
            name: "HazardId",
            label: 'Hazard ID',
            type: 'text',
            value:'',
            maxLength: '10',
            
          },
          {
            name: "ErgGuideNumber",
            label: 'ERG Guide Number',
            type: 'text',
            maxLength: '10',
            
          },
          {
            name: "HazardClass",
            label: 'Hazard Class',
            type: 'text',
           
          },
          {
            name: "LabelsRequired",
            label: 'Labels Required',
            type: 'text',
          
          },
          {
            name: "AdditionalInfo",
            label: 'Additional Info',
            type: 'text',
           
          },
          {
            name: "PackingGroup",
            label: 'Packing Group',
            type: 'text',
            
          },
          {
            name: "PassengerCargoMaxNetQty",
            label: 'Passenger & Cargo Max Net Qty',
            type: 'text',
           
          },
          {
            name: "Description",
            label: "Proper Shipping Name",
            type: "text",
          },
          {
            name: "CanadaPermitted",
            label: "Canada Permitted",
            type: "text",
          },
          {
            name: "CargoAircraftOnlyQuantity",
            label: "Cargo Aircraft Only Quantity",
            type: "text",
          },
          {
            name: "CargoAircraftOnlyUnitOfMeasure",
            label: "Cargo Aircraft Only Unit of Measure",
            type: "text",
          },
          {
            name: "DoNotPrintPsnReferenceOnly",
            label: "Do Not Print PSN Reference Only",
            type: "text",
          },
          {
            name: "ExceptedQuantityCode",
            label: "Excepted Quantity Code",
            type: "text",
          },
          {
            name: "ExemptionRequired",
            label: "Exemption Required",
            type: "text",
          },
          {
            name: "Forbidden",
            label: "Forbidden",
            type: "text",
          },
          {
            name: "LtdQtyMaxNetQtyPerPackage",
            label: "Limited Quantity Max Net Qty Per Package",
            type: "text",
          },
          {
            name: "LtdQtyPackingInstructions",
            label: "Limited Quantity Packing Instructions",
            type: "text",
          },
          {
            name: "LtdQtyQuantity",
            label: "Limited Quantity",
            type: "text",
          },
          {
            name: "LtdQtyUnitOfMeasure",
            label: "Limited Quantity Unit of Measure",
            type: "text",
          },
          {
            name: "PackagingExceptions",
            label: "Packaging Exceptions",
            type: "text",
          },
          {
            name: "PackagingNonBulk",
            label: "Packaging Non-Bulk",
            type: "text",
          },
          {
            name: "PassengerCargoAircraftPackingInstructions",
            label: "Passenger & Cargo Aircraft Packing Instructions",
            type: "text",
          },
          {
            name: "PassengerCargoAircraftQuantity",
            label: "Passenger & Cargo Aircraft Quantity",
            type: "text",
          },
          {
            name: "PassengerCargoAircraftUnitOfMeasure",
            label: "Passenger & Cargo Aircraft Unit of Measure",
            type: "text",
          },
          {
            name: "TechInfoFlag",
            label: "Technical Info Flag",
            type: "text",
          },
        ]
      }],
    popupAddFormHeader: "Add Dangerous Goods",
    popupEditFormHeader: "Update Dangerous Goods",
    popupViewFormHeader: "View Dangerous Goods",
    pageTitle: 'Dangerous Goods',
  }