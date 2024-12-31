
import { Component, OnInit, ViewChild } from '@angular/core';
import { Validators, FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ERPSHIPService } from '../erpship.service';
import { RegisterCompanyService } from '../register-company.service';
import { UserDataService } from '../services/user-data.service';
import { MessageService } from 'primeng/api';
import { WarningPopupComponent } from '../popup/warning-popup/warning-popup.component';
import { SharedService } from '../services/ship-now/shared.service';
import { lastValueFrom } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { RuntimeConfigService } from '../services/runtime-config.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  pdfSrc = "https://eshipjetsatge.blob.core.windows.net/eshipjet-stage/yourfile.pdf"
  companyLogo: string;
  constructor(private router: Router, 
    private xfservice: ERPSHIPService,
    private regcomservise:RegisterCompanyService,
    private userContext : UserDataService,
    private messageService:MessageService, 
    private sharedService: SharedService,
    private cookieService: CookieService,
    private runtimeConfigService: RuntimeConfigService) {  }
  @ViewChild(WarningPopupComponent) warningPopup: WarningPopupComponent;
  loginForm: any;
  submitted = false;
  openRegisterFormDialog=false;
  newcompany:any={};
  isValid:boolean = true;
  showPassword: boolean = false;

  async ngOnInit() {
    this.loginForm = new FormGroup({
      'login': new FormControl('', Validators.required),
      'password': new FormControl('', Validators.required)
    });

    var config = await lastValueFrom(this.runtimeConfigService.loadConfig());
    if(config.environment == 'Demo'){
      var containerName = 'company-logo-demo'; 
    }else{
      var containerName = 'company-logo-dev'; 
    }
    this.companyLogo = `https://eshipjetsatge.blob.core.windows.net/${containerName}/companylog?sv=2022-11-02&ss=bfqt&srt=sco&sp=rwdlacupiytfx&se=2025-12-06T18:01:02Z&st=2024-12-07T10:01:02Z&spr=https&sig=DkamrpjwQcJhMJw4v%2FW6wXZ50DfR4KCJ8eg74c4mvmI%3D`
  }


  onSubmit() {
    this.submitted = true;
    this.xfservice
      .processLogin(this.loginForm.value)
      .subscribe((response) => {
        console.log(response);
        // response.headers.keys().map((key: any) => console.log(`${key}: ${response.headers.get(key)}`));
        // console.log('JWT : ' + response.headers.get('x-token'))
        window.sessionStorage.setItem('X-Token', response.headers.get('x-token'))

        const dtoken: any = JSON.stringify(JSON.parse(window.atob(response.headers.get('x-token').split('.')[1])))
        let date = new Date();
        date.setTime(date.getTime() + (1 * 24 * 60 * 60 * 1000));
        const expires = "expires=" + date.toUTCString();
        document.cookie = 'role' + "=" + dtoken + "; " + expires + "; path=/";
        this.router.navigate(['home/DashBoard'])
      }, error => {
        //console.log("Error is : " + JSON.stringify(error));
        this.isValid = false;

      });
  }
payload={login: "", password: ""}

  processlogin() {
    this.submitted = true;
    this.xfservice
      .processLogin(this.payload)
      .subscribe(async (response) => {
        console.log(response.body);
        // response.headers.keys().map((key: any) => console.log(`${key}: ${response.headers.get(key)}`));
        // console.log('JWT : ' + response.headers.get('x-token'))
        window.sessionStorage.setItem('X-Token', response.body?.key)
        let datatoSend = response.body;
        if(!this.cookieService.get('role')){
          const roleDetails = await lastValueFrom(this.xfservice.getRoleDetails({"Role":  response?.body?.Role}));
          this.sharedService.updateRoleDetails(roleDetails); 
        }
        console.log("datatoSend", datatoSend);
        
        // Update body to only include user_id
        datatoSend.body = {
          user_id: datatoSend.user_id // Only assign the user_id to the body
        };
        
        console.log("datatoSend with body:", datatoSend);        
        
        this.userContext.setEncryptedCookie('usercontext',datatoSend,7);
        const dtoken: any = JSON.stringify(JSON.parse(window.atob(response?.body?.key.split('.')[1])))
        let date = new Date();
        date.setTime(date.getTime() + (1 * 24 * 60 * 60 * 1000));
        const expires = "expires=" + date.toUTCString();
        document.cookie = 'role' + "=" + dtoken + "; " + expires + "; path=/";
        this.router.navigate(['home/DashBoards'])
      }, error => {
        //console.log("Error is : " + JSON.stringify(error));
        this.isValid = false;
        if(error.error.status === false)
        {
          this.warningPopup.showWarning(error.error.message);
        }

      });
  }



  openRegister():void{
    this.openRegisterFormDialog=true
  }
  saveCompany(){   
    this.regcomservise.saveCompany(this.newcompany).subscribe(data=>alert("Company Created"), error=>{alert(error)});
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  openForgotPasswordDialog: boolean = false;

  forgotPasswordData = {
    email: '',
    password: '',
    confirmPassword: '',
  };

  resetPassword() {
    if (this.forgotPasswordData.password !== this.forgotPasswordData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Call your API to reset password
    const payload = {
      email: this.forgotPasswordData.email,
      password: this.forgotPasswordData.password,
    };

    console.log('Reset Password Payload:', payload);

    // Call the service and handle response
    // Example: this.authService.resetPassword(payload).subscribe(...)
  }
}
