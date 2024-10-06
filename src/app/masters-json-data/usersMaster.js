export const userMaster = {
    ConfigKey:'users',
    columns:[
        {
          header: 'Location ID',
          fieldName: 'LocationId',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'User Id',
          fieldName: 'UserId',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'Role',
          fieldName: 'Role',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'IsActive',
          fieldName: 'IsActive',
          fieldType: 'Textbox',
          editable: false,
          visible: true,
          datatype: 'string',
        },
        {
          header: 'ID',
          fieldName: 'id',
          fieldType: 'Textbox',
          editable: false,
          visible: false,
          datatype: 'string',
        }
      ],
      mandatoryColumns : [
        'LocationId',
        'UserId',
        'Role',
        'IsActive',
        'id'
      ],
      thumbnailDetails:{
        Title:'Total ship from Users',
        buttonName:'Add User',
        // documentCountList:documentCountList,
        totalCountLabel: 'Users'
      },
      requiredMasterFormData :[
        "LocationId","companyName","phoneNumber","email","contactName","AddressLineOne",
        "AddressLineTwo","postalCode","city",
      ],
      formFieldSections:[{img:"assets/images/ph_address-book-bold.png",label:'Users',masterFormFields : [
        {
            name:"LocationId",
            label:'Location Id',
            type:'dropdown',
            options:[],
        },
        {
            name:"companyName",
            label:'Company Name',
            type:'text',
        },
        {
            name:"phoneNumber",
            label:'Phone',
            type:'text',
        },
        {
            name:"email",
            label:'Email',
            type:'text',
        },
        {
            name:"contactName",
            label:'Contact Name',
            type:'text',
        },
        {
            name:"AddressLineOne",
            label:'Address Line 1',
            type:'text',
        },
        {
            name:"AddressLineTwo",
            label:'Address Line 2',
            type:'text',
        },
        {
            name:"postalCode",
            label:'Zip/Postal Code',
            type:'text',
        },
        {
            name:"city",
            label:'City',
            type:'text',
        },
        {
            name:"state",
            label:'State',
            type:'dropdown',
            options:[]
        },
        {
            name:"country",
            label:'Country',
            type:'dropdown',
            options:[]
        },
        {
            name:"UserId",
            label:'User ID',
            type:'text',
        },
        {
            name:"password",
            label:'Password',
            type:'text',
        },
        {
            name:"Role",
            label:'Role',
            type:'dropdown',
            options:[]
        },
        {
            name:"IsActive",
            label:'IsActive',
            type:'inputSwitch',
        }
        
      ]}],
      popupFormHeader:"Create User",
      pageTitle:'Users',
      
}
// lId
// companyName
// contactname
// add1
// add2