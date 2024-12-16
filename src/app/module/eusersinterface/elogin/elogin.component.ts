import { Component, OnInit, ViewChild } from '@angular/core';
import { Validators, FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ERPSHIPService } from 'src/app/erpship.service';
import { WarningPopupComponent } from 'src/app/popup/warning-popup/warning-popup.component';
import { RegisterCompanyService } from 'src/app/register-company.service';
import { UserDataService } from 'src/app/services/user-data.service';
@Component({
  selector: 'app-elogin',
  templateUrl: './elogin.component.html',
  styleUrl: './elogin.component.scss'
})
export class EloginComponent implements OnInit {
  pdfSrc = "https://eshipjetsatge.blob.core.windows.net/eshipjet-stage/yourfile.pdf"
  constructor(private router: Router, private xfservice: ERPSHIPService,private regcomservise:RegisterCompanyService,private userContext : UserDataService,private messageService:MessageService) { }
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  loginForm: any;
  submitted = false;
  openRegisterFormDialog=false;
  newcompany:any={};
  isValid:boolean = true;
  showPassword: boolean = false;

  ngOnInit() {
    this.loginForm = new FormGroup({
      'login': new FormControl('', Validators.required),
      'password': new FormControl('', Validators.required)
    });
  }


  onSubmit() {
    this.submitted = true;
    this.xfservice
      .processLogin(this.loginForm.value)
      .subscribe((response) => {
        console.log(response);
        let datatoSend = response.body;
        console.log("datatoSend", datatoSend);
        
        // Update body to only include user_id
        datatoSend.body = {
          user_id: "0007" // Only assign the user_id to the body
        };
        
        console.log("datatoSend with body:", datatoSend);        
        
        this.userContext.setEncryptedCookie('usercontext',datatoSend,7);
        // response.headers.keys().map((key: any) => console.log(`${key}: ${response.headers.get(key)}`));
        // console.log('JWT : ' + response.headers.get('x-token'))
        window.sessionStorage.setItem('X-Token', response.headers.get('x-token'))

        const dtoken: any = JSON.stringify(JSON.parse(window.atob(response.headers.get('x-token').split('.')[1])))
        let date = new Date();
        date.setTime(date.getTime() + (1 * 24 * 60 * 60 * 1000));
        const expires = "expires=" + date.toUTCString();
        document.cookie = 'role' + "=" + dtoken + "; " + expires + "; path=/";
        this.router.navigate(['elogin/DashBoard'])
      }, error => {
        //console.log("Error is : " + JSON.stringify(error));
        this.isValid = false;

      });
  }
payload={email: "", password: ""}

  // processlogin() {
  //   this.submitted = true;
  //   this.xfservice
  //     .processLogin(this.payload)
  //     .subscribe((response) => {
  //       console.log(response.body);
  //       // response.headers.keys().map((key: any) => console.log(`${key}: ${response.headers.get(key)}`));
  //       // console.log('JWT : ' + response.headers.get('x-token'))
  //       window.sessionStorage.setItem('X-Token', response.body?.key)
  //       let datatoSend = response.body;
  //       delete datatoSend.ConfigureRoles;
  //       console.log("datatoSend", datatoSend);
        
  //       // Update body to only include user_id
  //       datatoSend.body = {
  //         user_id: datatoSend.user_id // Only assign the user_id to the body
  //       };
        
  //       console.log("datatoSend with body:", datatoSend);        
        
  //       this.userContext.setEncryptedCookie('usercontext',datatoSend,7);
  //       const dtoken: any = JSON.stringify(JSON.parse(window.atob(response?.body?.key.split('.')[1])))
  //       let date = new Date();
  //       date.setTime(date.getTime() + (1 * 24 * 60 * 60 * 1000));
  //       const expires = "expires=" + date.toUTCString();
  //       document.cookie = 'role' + "=" + dtoken + "; " + expires + "; path=/";
  //       this.router.navigate(['home/DashBoards'])
  //     }, error => {
  //       //console.log("Error is : " + JSON.stringify(error));
  //       this.isValid = false;
  //       if(error.error.status === false)
  //       {
  //         this.warningPopup.showWarning(error.error.message);
  //       }

  //     });
  // }

 // Login method
 processlogin() {
  this.submitted = true;
  this.regcomservise.processLogin(this.payload).subscribe(
    (response) => {
      if(response.responseCode === 1000)
      {
        console.log(response);
        let datatoSend = response;
        console.log("datatoSend", datatoSend);
        
        // Update body to only include user_id
        datatoSend.body = {
          user_id: "0007" // Only assign the user_id to the body
        };
        
        console.log("datatoSend with body:", datatoSend);        
        
        this.userContext.setEncryptedCookie('usercontext',datatoSend,7);
        // Save JWT token to sessionStorage
        window.sessionStorage.setItem('X-Token', response.token);
        this.router.navigate(['/elogin/DashBoard']);
       
      }
      else
      {
          this.warningPopup.showWarning("Failed to Login")
      }
     
    
    },
    (error) => {
      console.error('Login Error:', error);
      this.isValid = false;
      if (error.error.status === false) {
        this.warningPopup.showWarning(error.error.message);
      }
    }
  );
}


  openRegister():void{
    this.openRegisterFormDialog=true
  }
//   saveregister(registerForm: any) {
//     if (registerForm.valid) {
//         this.regcomservise.saveCompany(this.newcompany)
//             .subscribe(
//                 data => alert("Company Created"),
//                 error => alert(error)
//             );
//     } else {
//         alert("Please fill out all required fields correctly.");
//     }
// }

  // Register company method
  saveregister(registerForm: any) {
    if (registerForm.valid) {
      this.regcomservise.saveCompany(this.newcompany).subscribe(
        (data) => {
          if(data.responseCode === 1000)
          {
            this.warningPopup.showWarning("Company Created Succesfully")
            this.openRegisterFormDialog = false;
            this.newcompany = {};
          }
          else {
            this.warningPopup.showWarning("Failed to Create Company")

          }
        },
        (error) => {
          alert(error);
        }
      );
    } else {
      alert('Please fill out all required fields correctly.');
    }
  }
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}
{

}
