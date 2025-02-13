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
        "header": "Location Name",
        "fieldName": "LocationName",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string",
      },
      {
        "header": "Hazmat Id",
        "fieldName": "HazmatId",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Product No",
        "fieldName": "ProductNo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Proper Shipping Name",
        "fieldName": "ProperShippingName",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Technical Name for N.O.S and other Generic Proper Shipping Names",
        "fieldName": "TNos",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "number"
      },
      {
        "header": "Additional Proper Shipping Name (Mixtures, Solutions, Concentrations, Etc.)",
        "fieldName": "APSName",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Additional Shipping Information",
        "fieldName": "AShipInfo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Additional Handling Information",
        "fieldName": "AHInfo",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Package Type'",
        "fieldName": "packageType",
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
        "header": "UN No",
        "fieldName": "UN",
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
        "header": "Destination",
        "fieldName": "Destination",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Packing Group",
        "fieldName": "PackingGroup",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Hazard Class",
        "fieldName": "HazardClass",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Sub Hazard Class",
        "fieldName": "SubHazardClass",
        "fieldType": "Textbox",
        "editable": false,
        "visible": false,
        "datatype": "string"
      },
      {
        "header": "Packing Instructions",
        "fieldName": "PackingInstructions",
        "fieldType": "imageUpload",
        "editable": false,
        "visible": true,
        "datatype": "string"
      }, 
      {
        "header": "Quantity",
        "fieldName": "Quantity",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Quantity UOM",
        "fieldName": "QuantityUOM",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Net Weight Per Inner Container",
        "fieldName": "NetWeightPIC",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "# of Inner Container",
        "fieldName": "InnerContainer",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Inner Packaage Type",
        "fieldName": "InnerPackageType",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Gross Weight Per Inner Container",
        "fieldName": "GrossWeightIC",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Inner Container Weight UOM",
        "fieldName": "InnerCWUOM",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Status",
        "fieldName": "IsActive",
        "fieldType": "inputSwitch",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
    ],
    
    mandatoryColumns: [
      'Location Name',
      'Hazmat Id',
      'Product No',
      'Proper Shipping Name',
      'Technical Name for N.O.S and other Generic Proper Shipping Names',
      'Additional Proper Shipping Name (Mixtures, Solutions, Concentrations, Etc.)',
      'Additional Shipping Information',
      'Additional Handling Information',
      'Package Type',
      'Carrier',
      'Transport Mode',
      'UN No',
      'Destination',
      'Packing Group',
      'Hazard Class',
      'Sub Hazard Class',
      'Packing Instructions',
      'Quantity',
      'Quantity UOM',
      'Net Weight Per Inner Container',
      '# of Inner Container',
      'Inner Packaage Type',
      'Gross Weight Per Inner Container',
      'Inner Container Weight UOM',
      'Status'
    ],
    thumbnailDetails: {
      Title: 'Dangerous Goods',
      buttonName: 'Add Dangerous Goods',
      totalCountLabel: 'Total Dangerous Goods',
      splitBtnOptions:[{name:"importDangerousGoods",label:'Import Dangerous Goods'}]
    },
    requiredMasterFormData: {
        LocationId: "Location ID",
        ProductNo: "Product No",
        HazmatId: "Hazmat Id",
        Quantity: "Quantity",
        ProperShippingName: 'Proper Shipping Name',
        AShipInfo: 'Additional Shipping Information',
        AHInfo: 'Additional Handling Information',
        packageType: 'Package Type',
        TransportMode: "Transport Mode",
        Destination: "Destination",
        PackingGroup: 'Packing Group',
        IsActive: "Status"
      },
    formFieldSections: [
      {
        // img: "assets/images/ship.png", label: 'Product', 
        masterFormFields: [
          {
            name: "LocationId",
            label: 'Location ID',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'location',
            optionLabel: 'LocationName',
            optionValue: 'LocationId',
            isActionable:true,
            bindData:false
          },
          {
            name: "ProductNo",
            label: 'Product No',
            type: 'text',
            maxLength: '15'
          },
          {
            name: "Quantity",
            label: 'Quantity',
            type: 'number',
            onChangeFlag: true, 
          },
          {
            name: "UN",
            label: 'UN No',
            type: 'text',
            maxLength: '10'
          },
          {
            name: "HazmatId",
            label: 'Hazmat Id',
            type: 'text',
            maxLength: '15'
          },
          {
            name: "ProperShippingName",
            label: 'Proper Shipping Name',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "TNos",
            label: 'Technical Name for N.O.S and other Generic Proper Shipping Names',
            type: 'text',
            maxLength: '35'
          },
          {
            name: "APSName",
            label: 'Additional Proper Shipping Name (Mixtures, Solutions, Concentrations, Etc.)',
            type: 'text',
            maxLength: '35'
          },
          {
            name: "AShipInfo",
            label: 'Additional Shipping Information',
            type: 'text',
            maxLength: '35'
          },
          {
            name: "AHInfo",
            label: 'Additional Handling Information',
            type: 'text',
            maxLength: '35'
          },
          {
            name: "packageType",
            label: 'Package Type',
            type: "dropdown",
            options:[{ label: 'LTR', value: 'LTR' }, { label: 'BOX', value: 'BOX' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "Carrier",
            label: 'Carrier',
            type: "dropdown",
            options: [],
            mappedOptionList: "",
            optionLabel: "name",
            optionValue: "code",
          },
          {
            name: "TransportMode",
            label: 'Transport Mode',
            type: "dropdown",
            options:[{ label: 'Car', value: 'Car' }, { label: 'Bus', value: 'Bus' }, { label: 'Air', value: 'Air' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "Destination",
            label: 'Destination',
            type: "dropdown",
            options: [],
            mappedOptionList: "countrylist",
            optionLabel: "name",
            optionValue: "code",
          },
          {
            name: "PackingGroup",
            label: 'Packing Group',
            type: "dropdown",
            options:[{ label: 'LTR', value: 'LTR' }, { label: 'BOX', value: 'BOX' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "HazardClass",
            label: 'Hazard Class',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "SubHazardClass",
            label: 'Sub Hazard Class',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "PackingInstructions",
            label: 'Packing Instructions',
            type: 'text',
            maxLength: '35'
          },
          {
            name: "QuantityUOM",
            label: 'Quantity UOM',
            type: "dropdown",
            options:[{ label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "NetWeightPIC",
            label: 'Net Weight Per Inner Container',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "InnerContainer",
            label: '# of Inner Container',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "InnerPackageType",
            label: 'Inner Packaage Type',
            type: "dropdown",
            options:[{ label: 'BOX', value: 'BOX' }, { label: 'LTR', value: 'LTR' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "GrossWeightIC",
            label: 'Gross Weight Per Inner Container',
            type: 'text',
            maxLength: '25'
          },
          {
            name: "InnerCWUOM",
            label: 'Inner Container Weight UOM',
            type: "dropdown",
            options:[{ label: 'LBS', value: 'LB' }, { label: 'KGS', value: 'KG' }],
            optionLabel: "label",
            optionValue: "value",
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls switchlabel',
            valueType:'boolean'
          }
        ]
      }],
    popupAddFormHeader: "Add Dangerous Goods",
    popupEditFormHeader: "Update Dangerous Goods",
    popupViewFormHeader: "View Dangerous Goods",
    pageTitle: 'Dangerous Goods',
  }