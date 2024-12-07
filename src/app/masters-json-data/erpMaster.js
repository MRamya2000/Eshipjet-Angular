export const erpMaster = {
    configKey: 'erp',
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
        "header": "ERP Name",
        "fieldName": "Name",
        "fieldType": "Textbox",
        "editable": false,
        "visible": true,
        "datatype": "string"
      },
      {
        "header": "ERP Code",
        "fieldName": "code",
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
      'Location Name',
      'ERP Name',
      'ERP Code',
      'Status',
    ],
    thumbnailDetails: {
      Title: 'ERP',
      buttonName: 'Add ERP',
      totalCountLabel: 'Total ERP',
      splitBtnOptions:[{name:"importErp",label:'import ERP'}]
    },
    requiredMasterFormData: {
        'LocationId':"Location ID",
        'Name': "ERP Name",
        'code': "ERP Code",
        'IsActive':'Status',
      },
    formFieldSections: [
      {
        img: "assets/images/ph_address-book-bold.png", label: 'ERP', masterFormFields: [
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
            name: "Name",
            label: 'ERP Name',
            type: 'text',
            maxLength: '60',
            editDisable: true
          },
          {
            name: "code",
            label: 'ERP Code',
            maxLength: '20',
            type: 'text',
          },
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls',
            valueType:'boolean'
          }
        ]
      }],
    popupAddFormHeader: "Add ERP",
    popupEditFormHeader: "Update ERP",
    popupViewFormHeader: "View ERP",

    pageTitle: 'ERP',
  }