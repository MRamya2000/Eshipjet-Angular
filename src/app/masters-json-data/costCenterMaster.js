
export const costCenterMaster = {
    configKey: 'costcenter',
    isFilterAvail: true,
    loadBasedOnLocation: true,
    documentCountList :{
      'total': "totalRecords",
      'active' : "totalActive",
      'inActive' : "totalInactive"
    },
    thumbNailFilter:'IsActive',
    columns : [
        {
          header: 'Location Name',
          fieldName: 'LocationName',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Cost Center Code',
          fieldName: 'code',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Description',
          fieldName: 'description',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Manager Name',
          fieldName: 'managername',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Manager Email',
          fieldName: 'manageremail',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Email Notification',
          fieldName: 'emailNotification',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Account No',
          fieldName: 'AccountNo',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Manager Phone No',
          fieldName: 'Phone',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        
        {
          header: 'Status',
          fieldName: 'IsActive',
          fieldType: 'inputSwitch',
          editable: false,
          visible: false,
          datatype: 'string',
        }
      ],
    
      mandatoryColumns : [
        'Location Name',
        'Code',
        'Description',
        'Manager Name',
        'Manager Email',
        'Phone No',
        'Account No',
        'Status'
      ],
    thumbnailDetails: {
      Title: 'Cost Center',
      buttonName: 'Add Cost Center',
      totalCountLabel: 'Total Cost Centers',
      splitBtnOptions:[{name:"importCostCenter",label:'import Cost Center'}]
    },
    requiredMasterFormData: {
        'LocationId':"Location Name",
        'managername': "Manager Name",
        'emailNotification':'Email Notification',
        'Phone':'Phone',
        'AccountNo': 'Account No'
      },
    formFieldSections: [
      {
        img: "assets/images/ph_address-book-bold.png", label: 'Cost Center', masterFormFields: [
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
            name: "code",
            label: 'Cost Center Code',
            type: 'text',
            editDisable: true
          },
          {
            name: "name",
            label: 'Cost Center Name',
            type: 'text',
            editDisable: true
          },
          {
            name: "managername",
            label: 'Manager Name',
            type: 'text',
            editDisable: true
          },
          {
            name: "manageremail",
            label: 'Manager Email',
            type: 'email',
            editDisable: true,
            maxLength: '50'
          },
          {
            name: "Phone",
            label: 'Manager Phone Number',
            type: 'phonenumber',
            editDisable: true,
            maxLength: '15'
          },
          {
            name: "AccountNo",
            label: 'Account No',
            type: 'text',
            editDisable: true,
          },
          {
            name: "emailNotification",
            label: 'Email Notification',
            type: 'dropdown',
            optionLabel: 'label',
            optionValue: 'name',
            options: [{
                label:'Yes',
                name:'Yes'
            },{
                label:'No',
                name:'No'
            }]
          },
          {
            name: "description",
            label: 'Description',
            type: 'textarea',
            editDisable: true,
            cls:"description-cls",
            fieldCls:'textArea-cls'
          },
         
          {
            name: "IsActive",
            label: 'Status',
            type: 'inputSwitch',
            cls: 'switchCls',
            valueType:'boolean'
          },
        ]
      }],
    popupAddFormHeader: "Add Cost Center",
    popupEditFormHeader: "Update Cost Center",
    popupViewFormHeader: "View Cost Center",
    pageTitle: 'Cost Center',
  }