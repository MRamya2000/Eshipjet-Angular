export const shipmentStatusMaster = {
    configKey: 'shipmentstatuses',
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
        "fieldType": "colorPicker",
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
      {
          "header": "Status",
          "fieldName": "IsActive",
          "fieldType": "inputSwitch",
          "editable": false,
          "visible": true,
          "datatype": "string"
      }
    ],
    
    mandatoryColumns: [
      'code',
      'colorpicker',
      'description',
    ],
    thumbnailDetails: {
      Title: 'Statuses',
      buttonName: 'Add Status',
      totalCountLabel: 'Total Statuses',
      splitBtnOptions:[{name:"shipmentstatus",label:'Import Statuses'}]
    },
    requiredMasterFormData: {
        'code':"Code",
        'colorpicker': "Color Picker",
        'description':'Description',
      },
    formFieldSections: [
      {
       // img: "", label: 'Shipment Status', 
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
            maxLength: '10',
            editDisable: true
          },
          {
            name: "description",
            label: 'Description',
            type: 'text',
            maxLength: '15'
          },
          {
            name: "colorpicker",
            label: 'Color Picker',
            type: 'colorPicker',
            labelClass:'statuse-colorPicker-cls',
            cls: 'statuse-colorPicker-cls',
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'statuse-status-cls switchCls',
            valueType:'boolean',
            labelClass:'statuse-status-cls'

          }
        ]
      }],
    popupAddFormHeader: "Add Status",
    popupEditFormHeader: "Update Status",
    popupViewFormHeader: "View Status",
    pageTitle: 'Statuses',
  }