export const shipmentStatusMaster = {
    configKey: 'shipmentstatuses',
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
        "header": "Code",
        "fieldName": "code",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string",
      },
      {
        "header": "Color Picker",
        "fieldName": "colorpicker",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "Description",
        "fieldName": "description",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      // {
          // "header": "Status",
          // "fieldName": "IsActive",
          // "fieldType": "inputSwitch",
          // "editable": false,
          // "visible": true,
          // "datatype": "string"
      // }
    ],
    
    mandatoryColumns: [
      'code',
      'colorpicker',
      'description',
    ],
    thumbnailDetails: {
      Title: 'Shipments Status',
      buttonName: 'Add Shipment Status',
      totalCountLabel: 'Total Shipments Status',
      splitBtnOptions:[{name:"shipmentstatus",label:'import shipment status'}]
    },
    requiredMasterFormData: {
        'code':"Code",
        'colorpicker': "Color Picker",
        'description':'Description',
      },
    formFieldSections: [
      {
        img: "", label: 'Shipment Status', 
        masterFormFields: [
          {
            name: "LocationId",
            label: 'Location Name',
            type: 'dropdown',
            options: [],
            mappedOptionList: 'location',
            optionLabel: 'LocationName',
            optionValue: 'LocationId',
            isActionable:true,
            bindData:false
          },
          {
            name: "code",
            label: 'Code',
            type: 'text',
          },
          {
            name: "description",
            label: 'Description',
            type: 'text',
          },
          {
            name: "colorpicker",
            label: 'Color Picker',
            type: 'colorPicker',
          },
          // {
          //   name: "IsActive",
          //   label: 'Status',
          //   type: 'inputSwitch',
          //   cls: 'switchCls',
          //   valueType:'boolean'
          // }
        ]
      }],
    popupFormHeader: "Create Shipment Status",
    pageTitle: 'Shipments Status',
  }