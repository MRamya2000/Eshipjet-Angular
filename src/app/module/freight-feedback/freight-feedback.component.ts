import { Component, EventEmitter, Input, Output, Sanitizer } from '@angular/core';
import { ShipRequestService } from './ship-request.service';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import moment from 'moment';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { UserDataService } from 'src/app/services/user-data.service';

@Component({
  selector: 'app-freight-feedback',
  templateUrl: './freight-feedback.component.html',
  styleUrl: './freight-feedback.component.scss'
})
export class FreightFeedbackComponent {
  @Input() Request:any;
  mockEvent : any = [];
  shipdata : any;
  freightForm: FormGroup;
  totalFreight: number = 0;
  carrierQuoteID : any;
  discountPattern: string = '^[0-9]+([.]{1}[0-9]{1,2})?$'; // Pattern for two decimal places
  approvalOptions = [
    { label: 'Approved', value: 'yes' },
    { label: 'Rejected', value: 'no' }
  ];
  defualtCarrierName: any;
  @Output() onSubmitEmitter = new EventEmitter<string>();
  submittedFormFlag: boolean;
  isDataLoaded: boolean;

  constructor(private shipRequestService: ShipRequestService,private route: ActivatedRoute,private fb: FormBuilder,private http : HttpClient, 
    private sanitizer: DomSanitizer, 
    private userContext: UserDataService,
   ) { }
  carrierToMap : any;
  selectedRowIndex: number | null = null;
  ngOnInit(): void { 
    let data = this.userContext.getDecryptedCookie('usercontext');
    this.defualtCarrierName = data?.CarrierName

    if(this.Request){
      this.loadFreightData(this.Request, true);
      this.mockEvent.shiprequest_id =this.Request.id;
      this.mockEvent.carrier =  this.defualtCarrierName;
      this.carrierToMap = this.defualtCarrierName;
      this.userType =  'Shipper';
    }else{
      this.route.queryParams.subscribe(params => {
        // Extract parameters from the URL
        this.mockEvent.shiprequest_id = params['id'];  // Access the 'id' query param
        this.mockEvent.carrier =  decodeURIComponent(params['Carrier']);
        this.carrierToMap = decodeURIComponent(params['Carrier']);
        this.userType =  params['userType'];  // Access the 'DocumentNumber' query param
        
        // Call fetchShipRequest using the extracted shiprequest_id
        if (this.mockEvent.shiprequest_id) {
          this.fetchShipRequest(this.mockEvent.shiprequest_id);
        }
      });
    }
    this.freightForm = this.fb.group({
      publishedFreight: ['', [Validators.required, Validators.min(0)]],
      transistDays: ['', [Validators.required, Validators.min(0)]],
      carrierQuoteID :['', [Validators.required, Validators.min(0)]],
      discountPercentage: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      shipperApproval: ['', Validators.required],
      clarifications: [""]  // Add the clarifications field
    });
    // Subscribe to changes and perform calculations
    this.freightForm.get('publishedFreight')?.valueChanges.subscribe(value => {
      this.calculateTotalFreight();
    });

    this.freightForm.get('discountPercentage')?.valueChanges.subscribe(value => {
      this.calculateTotalFreight();
    });
    
      // Watch for changes in input fields
  }
  
  isClarificationsFilled = false;
  isFreightFieldsFilled = false;

  checkFieldState() {
    const publishedFreight = this.freightForm.get('publishedFreight')?.value;
    const discountPercentage = this.freightForm.get('discountPercentage')?.value;
    const carrierQuoteID = this.freightForm.get('carrierQuoteID')?.value;
    const clarifications = this.freightForm.get('clarifications')?.value;
  
    // If any Freight field has a value, disable Clarifications section
    this.isFreightFieldsFilled = !!(publishedFreight || discountPercentage || carrierQuoteID);
  
    // If Clarifications has a value, disable Freight section
    this.isClarificationsFilled = !!clarifications;
  }
  generatePDF(): void {
    const data = document.getElementById('pdf-content'); // The HTML container you want to convert to PDF

    if (data) {
      // Use html2canvas to capture the HTML content
      html2canvas(data).then(canvas => {
        // Convert canvas to image data
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF();

        // Add image to PDF, scaling it to fit
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297); // A4 size is 210x297 mm

        // Save the PDF
        pdf.save('freight-quote-request.pdf');
      });
    }
  }
  selectedRecordDetails : any;
  fetchShipRequest(requestId: number): void {
    this.shipRequestService.getShipRequest(requestId).subscribe({
      next: (data) => {
        this.loadFreightData(data);
      },
      error: (err) => {
        // console.error('Error fetching ship request:', err);
      }
    });
  }

  loadFreightData(data, isRequestData=false){
    // console.log('API Response:', data);
    if(isRequestData){
      this.shipdata = data; // Map the data as needed
    // console.log('API Response:', this.shipdata);
    this.moveCustomerApprovalToLast();
    this.data = this.shipdata.freightQuoteData;
    this.data = this.shipdata.freightQuoteData
    .map(item => {
    // Set `selected` to false for all items if not already set
    item.selected = item.selected !== undefined ? item.selected : false;
    return item;
    })
    .filter(item => item.totalfreightcost !== "" && item.totalfreightcost !== undefined);
    this.carrierQuoteID =  this.data?.[0]?.feedback.carrierQuoteID || "ART2AA321";
    const carrier = this.shipdata.freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === (this.shipdata?.CarrierDetails?.Carrier?.[0]?.toString().trim().toLowerCase() ??
      this.shipdata?.CarrierDetails?.Carrier?.toString().trim().toLowerCase())
    );
      console.log(carrier);
    this.selectedRecordDetails =  carrier;
    }
    else{
      this.shipdata = data?.[0]?.details; // Map the data as needed
    // console.log('API Response:', this.shipdata);
    this.moveCustomerApprovalToLast();
    this.data = this.shipdata.freightQuoteData;
    this.data = this.shipdata.freightQuoteData
    .map(item => {
    // Set `selected` to false for all items if not already set
    item.selected = item.selected !== undefined ? item.selected : false;
    return item;
    })
    .filter(item => item.totalfreightcost !== "" && item.totalfreightcost !== undefined);
    this.carrierQuoteID =  this.data?.[0]?.feedback.carrierQuoteID || "ART2AA321";
    const carrier = this.shipdata.freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent?.carrier?.toString().trim().toLowerCase()
    );
      console.log(carrier);
    this.selectedRecordDetails =  carrier;

    }
    this.submittedFormFlag = this.shipdata.HeaderInfo.QuoteStatus == 'Submitted';
    this.isDataLoaded =true;
    
  }

  getRelativeTime(timestamp: string): string {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - time.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return `${diffInSeconds} seconds ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    } else if (diffInSeconds < 2592000) {
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    } else {
      return time.toLocaleDateString(); // Default to full date if it's too old
    }
  }

  moveCustomerApprovalToLast() {
    const customerApprovalIndex = this.shipdata.SpecialServices.findIndex(
      (item) => item.label === 'Customer Approval'
    );
  
    if (customerApprovalIndex !== -1) {
      // Remove "Customer Approval" from its current position
      const [customerApproval] = this.shipdata.SpecialServices.splice(customerApprovalIndex, 1);
      // Push it to the end of the array
      this.shipdata.SpecialServices.push(customerApproval);
    }
  }
  selectedCarrierName: string;

  isModalOpen = false;
  modalImageUrl: string = '';
  caption: string = '';

  openImageModal(imageUrl: string): void {
    this.modalImageUrl = imageUrl;
    this.isModalOpen = true;
    this.caption = 'Your caption goes here'; // Set any custom caption if required
    // console.log('Open image modal with URL:', imageUrl);
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.modalImageUrl = '';
  }

  calculateTotalFreight(event: Event=null): void {
    if(event){
      const input = event.target as HTMLInputElement;
      const value = input.value;
      input.value = value.replace(/[^0-9]/g, '')
    }
    this.isFreightFieldsFilled = true;
    const publishedFreight = this.freightForm.get('publishedFreight')?.value || 0;

    if(publishedFreight === 0)
      {
        this.isFreightFieldsFilled = false;
      }
      if(publishedFreight > 0)
        {
          this.isFreightFieldsFilled = true;
        }
    const discountPercentage = this.freightForm.get('discountPercentage')?.value || 0;

    const discountAmount = (publishedFreight * discountPercentage) / 100;
    this.totalFreight = Math.abs(publishedFreight - discountAmount);
    this.updateApprovalStatus();
  }
  validateDiscount(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const value = parseFloat(inputElement.value);
  
    if (value > 100) {
      inputElement.value = '100'; // Set to max value if it exceeds 100
      this.freightForm.get('discountPercentage')?.setValue(100); // Update the form control value
    } else if (value < 0) {
      inputElement.value = '0'; // Set to min value if it's below 0
      this.freightForm.get('discountPercentage')?.setValue(0); // Update the form control value
    }
  }
  
  // Handle form submission
  onSubmit(): void {
    console.log(this.mockEvent.carrier);
    console.log(this.shipdata.freightQuoteData);
    console.log("this.selectedRecordDetails",this.selectedRecordDetails);
    // Find the carrier object by CarrierName
    const carrier = this.shipdata.freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
  );
      console.log(carrier);
    this.onSubmitEmitter.emit('');
    
      // Check if the carrier already has feedback and the quoteStatus is 'Received'
    if (carrier &&  carrier && carrier.quoteStatus === 'Rejected') {
      // If already submitted with 'Received' status, show SweetAlert and prevent submission
      Swal.fire({
        title: 'Form Already Submitted',
        text: 'The form has already been submitted and cannot be submitted again.',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#3085d6',
        allowOutsideClick: false
      });
      return; // Prevent the submission and API call
    }
  
    const clarificationsValue = this.freightForm.get('clarifications')?.value;

    // Check if the form is invalid, highlight fields if necessary
    // if (this.freightForm.invalid && clarificationsValue === "") {
    //   this.higlight();
    //   return; // Stop further execution if form is invalid
    // }
  
    // Form is valid, proceed with the submission logic
   
    console.log(this.shipdata);
    if(clarificationsValue === "")
    {
      this.updateCarrierFeedback(this.shipdata.freightQuoteData, this.mockEvent.carrier, this.freightForm.value, this.shipdata);
      this.shipdata.emailType = "Response";
      console.log("this.shipdata",this.shipdata);
      this.makeAPIcalltoUpdate();
    }
    else{
      this.updateCarrierClarifications(this.shipdata.freightQuoteData, this.mockEvent.carrier, this.freightForm.value, this.shipdata);
      this.shipdata.emailType = "Clarifications";
      this.sendClarificationsEmail();
    }
    return;
  
    // Handle form submission logic here (if any)
  }

  customerApporvalEmailHTML : any;

  sendClarificationsEmail()
  {
 

        // Find the carrier object by CarrierName
        const carrier = this.shipdata.freightQuoteData.find(c => 
          c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
      );
          console.log(carrier);
          
        //   this.customerApporvalEmailHTML = `
        //   <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        //     <p>Dear Stotheby's,</p>
        
        //     <p>We have reviewed the shipping details for your order and found that some clarifications are required in order to proceed with the shipment. Kindly review the details below and provide the necessary updates to ensure the smooth processing of your order.</p>
            
        //     <p style="margin: 20px 0; font-size: 16px;">
        //      <span>Clarifications : <span style="color:red,font-weight:600">${carrier?.feedback?.clarifications} </span></span>
        //     </p>
        
        //     <p>If you have any questions or need further clarification, please don’t hesitate to reach out to us.</p>
            
        //     <p>Thank you for your cooperation and prompt attention to this matter.</p>
            
        //     <p style="margin-top: 30px; font-size: 14px; color: #555;">
        //       <strong>Shipping Department</strong><br>
        //       eShipJet.ai, Inc.<br>
        //       <strong>Phone:</strong> (888) 464-2306<br>
        //       <strong>Email:</strong> <a href="mailto:info@eshipjet.ai" style="color: #007bff; text-decoration: none;">info@eshipjet.ai</a>
        //     </p>
        //   </div>
        // `;
        this.customerApporvalEmailHTML = `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <p>Dear Sotheby's,</p>

    <p>We have reviewed the shipping details for your order and found that some additional information is required in order to proceed with the shipment. Kindly review the details below and provide the necessary updates to ensure the smooth processing of your order.</p>
    
    <p style="margin: 20px 0; font-size: 16px;">
      <strong>Additional Information:</strong> 
      <span style="color: red; font-weight: 600;">${carrier?.feedback?.clarifications}</span>
    </p>

    <p>Thank you for your cooperation and prompt attention to this matter.</p>

    <p style="margin-top: 30px; font-size: 14px; color: #555;">
      <strong>Shipping Department</strong><br>
      eShipJet.ai, Inc.<br>
      <strong>Phone:</strong> (888) 464-2306<br>
      <strong>Email:</strong> <a href="mailto:info@eshipjet.ai" style="color: #007bff; text-decoration: none;">info@eshipjet.ai</a>
    </p>
  </div>
`;

        console.log(" this.customerApporvalEmailHTML", this.customerApporvalEmailHTML);
    let dn = {
      "HeaderInfo":{
        "DocumentNumber" : this.shipdata.HeaderInfo.DocumentNumber
      }
  }
  let payload = {
 
    "email" : carrier?.carrierEmail,
    "body" : this.customerApporvalEmailHTML,
    "emailType" : "Clarifications",
    "data" : dn,
    "attachmentUrl" : this.filetoAttach
  }
  this.shipRequestService.sendEmailtoFreightCarrier(payload).subscribe({
    next: (response) => {
      // console.log(response);
      this.makeAPIcallforClarifications();
    
    },
    error: (err) => {
    },
  });
  }
  

  updateCarrierFeedback(freightQuoteData: any[], carrierName: string, formData: any,data : any): void {
    // Find the carrier object by CarrierName
   // const carrier = freightQuoteData.find(c => c.CarrierName === carrierName);
    const carrier = freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
  );
    let oldConversations = carrier.feedback.conversation;
    console.log("oldConversations",oldConversations);
    if (carrier) {
      // Update the feedback for the found carrier
      data.HeaderInfo.QuoteStatus = "Received"
      carrier.quoteStatus = "Received"
      carrier.totalfreightcost = formData.publishedFreight * (1 - (formData.discountPercentage / 100));
      carrier.feedback = {
        totalFreightCost: formData.publishedFreight,          // Setting the freight cost
        totalPublishedFreight: formData.publishedFreight,    // Assuming this is the same as the publishedFreight
        totalDiscountPercentage: formData.discountPercentage, // Setting the discount percentage
        totalFreight: formData.publishedFreight * (1 - (formData.discountPercentage / 100)), // Calculating the total freight after discount
        customerApprovalStatus: formData.customerApproval,   // Customer approval status
        shipperApprovalStatus: formData.shipperApproval ,
        totalTransistDays : formData.transistDays,
        carrierQuoteID : formData.carrierQuoteID,
        clarifications: formData.clarifications,
        conversation : oldConversations,     // Shipper approval status
      };
      
      // console.log('Updated Carrier:', carrier);
    }
  }


  
  updateCarrierClarifications(freightQuoteData: any[], carrierName: string, formData: any,data : any): void {
    // Find the carrier object by CarrierName
   // const carrier = freightQuoteData.find(c => c.CarrierName === carrierName);
    const carrier = freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
  );
  const conversation =  {
    role: "carrier",
    name : carrier.CarrierName,
    message: formData.clarifications,
    timestamp: new Date().toISOString(),
    attachments: this.filetoAttach
  }
  const feedbackData = {
    totalFreightCost: formData.publishedFreight,
    totalPublishedFreight: formData.publishedFreight,
    totalDiscountPercentage: formData.discountPercentage,
    totalFreight: formData.publishedFreight * (1 - (formData.discountPercentage / 100)),
    customerApprovalStatus: formData.customerApproval,
    shipperApprovalStatus: formData.shipperApproval,
    totalTransistDays: formData.transistDays,
    carrierQuoteID: formData.carrierQuoteID,
    clarifications: formData.clarifications,
    attachments: this.filetoAttach || [],
    conversation: []
  };
  
  feedbackData.conversation = carrier?.feedback?.conversation ? [...carrier.feedback.conversation, conversation] : [conversation];
  carrier.feedback = feedbackData;
  // Assign the feedback data to carrier.feedback
  data.HeaderInfo.QuoteStatus = "Submitted"
  carrier.quoteStatus = "Submitted";
  }
  

  
  updateCarrierFeedbackRejection(freightQuoteData: any[], carrierName: string, formData: any,data : any): void {
    // Find the carrier object by CarrierName
   // const carrier = freightQuoteData.find(c => c.CarrierName === carrierName);
    const carrier = freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
  );
    if(data)
    {
      data.HeaderInfo.QuoteStatus = "Received"
    }
  
    if (carrier) {
      // Update the feedback for the found carrier
      carrier.quoteStatus = "Rejected"
      carrier.totalfreightcost = formData.publishedFreight * (1 - (formData.discountPercentage / 100));
      carrier.feedback = {
        totalFreightCost: formData.publishedFreight || 0,          // Setting the freight cost
        totalPublishedFreight: formData.publishedFreight || 0,    // Assuming this is the same as the publishedFreight
        totalDiscountPercentage: formData.discountPercentage || 0, // Setting the discount percentage
        totalFreight: formData.publishedFreight * (1 - (formData.discountPercentage / 100)) || 0, // Calculating the total freight after discount
        customerApprovalStatus: formData.customerApproval || 0,   // Customer approval status
        shipperApprovalStatus: formData.shipperApproval || 0      // Shipper approval status
      };
      
      // console.log('Updated Carrier:', carrier);
    
    } 
    else {
      // console.log('Carrier not found');
    }
  }

  higlight()
  {
    Object.values(this.freightForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }
 isSelected: boolean = false;
  emailMessage: string = '';
  data: any; // Replace 'any' with the specific type if known

  @Output() dataChange = new EventEmitter<any[]>(); // To send dynamic updates to the parent
  minPublishedFreight
  selectedRows: any[] = [];
  selectAllChecked: boolean = false;
  userType : any = 'Shipper';
  userToSend : any;
  updateShipmentNotes(notes){
    if(this.userType === "customer")
      {
         this.userToSend = this.shipdata.ShipTo.CONTACT;
      }
      else
      {
        this.userToSend = this.carrierToMap
      }
    const newNote = [{
     
      date: new Date().toISOString(),
      name: this.userToSend,
      notes: notes
    }];
    if(!this.shipdata?.Notes){
    this.shipdata.Notes = newNote;
    }
    else{
      this.shipdata.Notes.unshift(newNote[0]);
    }
  }
  makeAPIcalltoUpdate() {
    console.log(this.shipdata);
    this.shipdata.HeaderInfo.CreatedDate = moment(this.shipdata.CreatedDate, 'MM/DD/YYYY hh:mm:ss A').toISOString();
    this.updateShipmentNotes('Carrier Provided Quotation');
    this.shipRequestService.saveShipRequest(this.shipdata).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          response = JSON.parse(response);
        }
        const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
        this.shipdata.CarrierDetails.Carrier = this.carrierToMap;

        // Call the sendEmail method and wait for it to complete
        this.sendEmail().then(() => {
          setTimeout(() => {
            if (this.userType === 'customer') {
              this.showThankYouMessageCustomer();
            } else {
              this.showThankYouMessage();
            }
          }, 3000);
          // Close the current browser tab after 5 seconds
          // setTimeout(() => {
          //   this.closeCurrentTab();
          // }, 5000);
        });
  
        if (response.id) {
          // Optionally: Trigger additional actions if needed
          // this.triggerMail(documentNo);
        }
      },
      error: (err) => {
        alert('Failed to save');
      }
    });
  }
  

  makeManagerAPIcalltoUpdate() {
    console.log(this.shipdata);
    this.shipRequestService.saveShipRequest(this.shipdata).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          response = JSON.parse(response);
        }
        const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
        this.shipdata.CarrierDetails.Carrier = this.carrierToMap;
        this.sendEmail().then(() => {
          setTimeout(() => {
            if (this.userType === 'customer') {
              this.showThankYouMessageCustomer();
            } else {
              this.showThankYouMessage();
            }
          }, 2000);
  
          // Close the current browser tab after 5 seconds
          setTimeout(() => {
            this.closeCurrentTab();
          }, 5000);
        });
      },
      error: (err) => {
        alert('Failed to save');
      }
    });
  }


  onRowRadioChange(rowData: any) {
    // Perform actions based on the selected row
    console.log('Selected row data:', rowData);
  }
  // Show a success message after the form is saved
  showThankYouMessage() {
    Swal.fire({
      title: 'Thank you for providing the Freight Quote',
      text: 'Your Freight Quote has been successfully saved.',
      icon: 'success',
      showConfirmButton: false,
      timer: 3000, // The popup will automatically close after 4 seconds
      didClose: () => {
        // Display the "closing in 5 seconds" message
        this.closeCurrentTab();
    
      }
    });
  }

    // Show a success message after the form is saved
    showThankYouMessageClarifications() {
      Swal.fire({
        title: 'Additional Information Requirement Noted – Shipper Will Be Notified.',
        text: 'Your Freight Quote has been successfully saved.',
        icon: 'success',
        showConfirmButton: false,
        timer: 3000, // The popup will automatically close after 4 seconds
        didClose: () => {
          // Display the "closing in 5 seconds" message
          this.closeCurrentTab();
      
        }
      });
    }


  showThankYouMessageCustomer() {
    Swal.fire({
      title: 'Thank you for approving the Freight Quote',
      text: 'Your Freight Quote has been successfully saved.',
      icon: 'success',
      showConfirmButton: false,
      timer: 3300, // The popup will automatically close after 4 seconds
      didClose: () => {
        // Display the "closing in 5 seconds" message
        this.closeCurrentTab();
    
      }
    });
  }



  showCloseMessage()
  {
    Swal.fire({
      title: 'Closing the tab in 5 seconds...',
      text: 'Please hold on.',
      icon: 'info',
      timer: 5000, // Show this message for 5 seconds
      showConfirmButton: false,
      didClose: () => {
        // Close the tab after the timer ends
       this.closeCurrentTab();
      }
    });
  }
  // Close the current browser tab
  closeCurrentTab() {
    // Close the browser tab
    if(!this.Request){
      window.location.href = 'about:blank'; // Navigates to a blank page

    }

  }
  updateApprovalStatus() {
    // If totalFreight is greater than 0, auto-approve it
    if (this.totalFreight > 0) {
      this.freightForm.get('shipperApproval')?.setValue('yes');
    } else {
      this.freightForm.get('shipperApproval')?.setValue('no');
    }
  }
  onTotalFreightChange(event: any) {
    this.totalFreight = parseFloat(event.target.value) || 0;
    this.updateApprovalStatus();  // Update shipperApproval based on totalFreight
  }
  setFreight(total: number) {
    this.totalFreight = total;
    if (this.totalFreight > 0) {
      // Automatically approve if totalFreight > 0
      this.freightForm.get('shipperApproval').setValue('yes');
    }
  }
  onReject(): void {
   // const carrier = this.shipdata.freightQuoteData.find(c => c.CarrierName === this.mockEvent.carrier);
    const carrier = this.shipdata.freightQuoteData.find(c => 
      c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
  );
    this.onSubmitEmitter.emit('');

    // Check if the carrier already has feedback and the quoteStatus is 'Rejected'
    if (carrier && carrier.quoteStatus === 'Received' && carrier.feedback || carrier && carrier.quoteStatus === 'Approved' || carrier && carrier.quoteStatus === 'Rejected') {
      // If already submitted, show a SweetAlert and prevent the API call
      Swal.fire({
        title: 'Form Already Submitted',
        text: 'The form has already been submitted and cannot be submitted again.',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#3085d6',
        allowOutsideClick: false
      });
      return; // Prevent the API call from happening
    }
  
    // If not already submitted, proceed with updating the feedback and making the API call
    this.updateCarrierFeedbackRejection(this.shipdata.freightQuoteData, this.mockEvent.carrier, this.freightForm.value, this.shipdata);
    this.shipdata.emailType = "Response";
    this.makeAPIcalltoUpdate();
  }

  // sendEmail()
  // {
  //   this.shipRequestService.sendEmailtoFreightCarrier(this.shipdata).subscribe({
  //     next: (response) => {
  //       // console.log(response);
  //     },
  //     error: (err) => {
  //   //    this.warningPopup.showWarning('Failed to send email for shipment');
  //     },
  //   });
  // }
  
  sendEmail(): Promise<void> {
    this.shipdata.HeaderInfo.CreatedDate = moment(this.shipdata.HeaderInfo.CreatedDate).format('MM/DD/YYYY hh:mm:ss A');
    return new Promise((resolve, reject) => {
      this.shipRequestService.sendEmailtoFreightCarrier(this.shipdata).subscribe({
        next: () => {
          console.log('Email sent successfully');
          resolve(); // Resolve the promise when the email is sent successfully
        },
        error: (err) => {
          console.error('Failed to send email', err);
          reject(err); // Reject the promise on email send failure
        },
      });
    });
  }
  
  

  onCustomerReject(): void {
    const carrier = this.shipdata.freightQuoteData.find(c => c.CarrierName === this.mockEvent.carrier);
  
    // Check if the carrier already has feedback and the quoteStatus is 'Rejected'
    if (carrier && carrier.quoteStatus === 'Received' && carrier.feedback || carrier && carrier.quoteStatus === 'Approved' || carrier && carrier.quoteStatus === 'Rejected') {
      // If already submitted, show a SweetAlert and prevent the API call
      Swal.fire({
        title: 'Form Already Submitted',
        text: 'The form has already been submitted and cannot be submitted again.',
        icon: 'warning',
        confirmButtonText: 'OK',
        confirmButtonColor: '#3085d6',
        allowOutsideClick: false
      });
      return; // Prevent the API call from happening
    }
  
    // If not already submitted, proceed with updating the feedback and making the API call
    this.updateCarrierFeedbackRejection(this.shipdata.freightQuoteData, this.mockEvent.carrier, this.freightForm.value, this.shipdata);
    this.shipdata.emailType = "Response";
    this.makeAPIcalltoUpdate();
  }

  onCustomerAccept(): void {
    if (this.selectedRowIndex !== null && this.selectedRowIndex >= 0) {
      // Retrieve the selected row data using the index
      const selectedRowData = this.data[this.selectedRowIndex];
      console.log('Selected Row Data:', selectedRowData);
  
      // Proceed with further logic
    } else {
      // Handle case where no radio button is selected
      Swal.fire({
        icon: 'warning',
        title: 'No Selection',
        text: 'Please select a row before proceeding.',
        confirmButtonText: 'OK',
      });
      return;
    }
  //  const carrier = this.shipdata.freightQuoteData.find(c => c.CarrierName === this.mockEvent.carrier);
 // const selectedRowData = this.shipdata.freightQuoteData.find(row => row.CarrierName === this.carrierToMap); // or use a unique identifier
  const selectedRowData = this.shipdata.freightQuoteData.find(c => 
    c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
);
  if (selectedRowData) {
    // Update the selected row's quoteStatus to "Approved"
    selectedRowData.quoteStatus = "Sent for Shipper Approval";

    // Update the global QuoteStatus
    this.shipdata.HeaderInfo.QuoteStatus = "Sent for Shipper Approval";

    // Append updated row back to the array (or replace it if needed)
    const index = this.shipdata.freightQuoteData.findIndex(row => row.CarrierName === selectedRowData.CarrierName);
    if (index !== -1) {
      // Update the existing row with the new status
      this.shipdata.freightQuoteData[index] = selectedRowData;
    }

    // Optionally, if you want to log the changes
    console.log('Updated Row Data:', selectedRowData);
    console.log('Updated Freight Quote Data:', this.shipdata.freightQuoteData);
  } else {
    // Handle case where the row isn't found (shouldn't happen if selection is valid)
    console.error('Selected row not found in data.');
  }
    // If not already submitted, proceed with updating the feedback and making the API call
  //  this.updateCarrierFeedbackRejection(this.shipdata.freightQuoteData, selectedRowData.CarrierName, this.freightForm.value, this.shipdata);
    this.shipdata.HeaderInfo.QuoteStatus = "Sent for Shipper Approval"
    this.shipdata.emailType = "Sent for Shipper Approval";
    console.log("this.shipdata.freightQuoteData",this.shipdata.freightQuoteData);
    this.updateShipmentNotes('Customer Reviewed the Freight Quote.');
    this.makeManagerAPIcalltoUpdateCustomer();
  }
  
  makeManagerAPIcalltoUpdateCustomer() {
    console.log(this.shipdata);
    this.shipRequestService.saveShipRequest(this.shipdata).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          response = JSON.parse(response);
        }
        const selectedRowData = this.shipdata.freightQuoteData.find(c => 
          c.CarrierName.trim().toLowerCase() === this.mockEvent.carrier.toString().trim().toLowerCase()
      );
        const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
        this.shipdata.CarrierDetails.Carrier = this.carrierToMap;
// Parse the input ISO date, add 5 hours, and then format it to the desired string format
this.shipdata.HeaderInfo.CreatedDate = moment(this.shipdata.CreatedDate)
  .add(5, 'hours')          // Add 5 hours
  .format('MM/DD/YYYY hh:mm A'); // Format to 'MM/DD/YYYY hh:mm A'

console.log(this.shipdata.HeaderInfo.CreatedDate);


        let payload = {
          "email": selectedRowData.carrierEmail,
          "body": `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
              <p>Dear ${selectedRowData.CarrierName},</p>
        
              <p>We are pleased to inform you that the customer has reviewed the provided freight quotes and selected your quote for their shipment.</p>
              
              <p><strong>Selected Quote Details:</strong></p>
              <table style="border-collapse: collapse; width: 100%; margin: 20px 0;">
                <tr>
                  <th style="text-align: left; border-bottom: 1px solid #ddd; padding: 8px;">Quote ID</th>
                  <td style="border-bottom: 1px solid #ddd; padding: 8px;">${this.shipdata.id}</td>
                </tr>
                <tr>
                  <th style="text-align: left; border-bottom: 1px solid #ddd; padding: 8px;">Shipment ID</th>
                  <td style="border-bottom: 1px solid #ddd; padding: 8px;">${this.shipdata.HeaderInfo.DocumentNumber}</td>
                </tr>
                <tr>
                  <th style="text-align: left; border-bottom: 1px solid #ddd; padding: 8px;">Carrier</th>
                  <td style="border-bottom: 1px solid #ddd; padding: 8px;">${selectedRowData.CarrierName}</td>
                </tr>
                <tr>
                  <th style="text-align: left; border-bottom: 1px solid #ddd; padding: 8px;">Quote Amount</th>
                  <td style="border-bottom: 1px solid #ddd; padding: 8px;">USD ${selectedRowData.feedback.totalFreight}</td>
                </tr>
              </table>
              
              <p>If you have any questions or need further clarification regarding this selection, please feel free to contact us.</p>
              
              <p>Thank you for your cooperation.</p>
              
              <p style="margin-top: 30px; font-size: 14px; color: #555;">
                <strong>Shipping Department</strong><br>
                eShipJet.ai, Inc.<br>
                <strong>Phone:</strong> (888) 464-2306<br>
                <strong>Email:</strong> <a href="mailto:info@eshipjet.ai" style="color: #007bff; text-decoration: none;">info@eshipjet.ai</a>
              </p>
            </div>
          `,
          "emailType": "Customer Approved",
          "data": this.shipdata,
        };
        this.shipRequestService.sendEmailtoFreightCarrier(payload).subscribe({
          next: () => {
            this.showThankYouMessageCustomer();

            console.log('Email sent successfully');
          },
         
        });
      },
      error: (err) => {
        alert('Failed to save');
      }
    });
  }
  checkClarifications(): void {
    const clarificationsValue = this.freightForm.get('clarifications')?.value;
    if(clarificationsValue != "")
    {
      this.isClarificationsFilled = true;
    }
    if(clarificationsValue === "")
    {
      this.isClarificationsFilled = false;

    }
    const submitButton = document.querySelector('button[type="submit"]') as HTMLButtonElement;

    // Enable or disable submit button based on whether clarifications are provided
    if (clarificationsValue && clarificationsValue.trim().length > 0) {
      submitButton.disabled = false;
    } else {
      submitButton.disabled = true;
    }
  }


  makeAPIcallforClarifications() {
    console.log(this.shipdata);
    this.shipdata.HeaderInfo.CreatedDate = moment(this.shipdata.CreatedDate, 'MM/DD/YYYY hh:mm:ss A').toISOString();
    this.shipdata.HeaderInfo.QuoteStatus = "Submitted";
    this.shipdata.HeaderInfo.Status = "Open"
    this.updateShipmentNotes('Carrier Requsted Clarifications');
    this.shipRequestService.saveShipRequest(this.shipdata).subscribe({
      next: (response) => {
        if (typeof response === 'string') {
          response = JSON.parse(response);
        }
        const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
        this.shipdata.CarrierDetails.Carrier = this.carrierToMap;

        // Call the sendEmail method and wait for it to complete
        this.showThankYouMessageClarifications();

  
        if (response.id) {
          // Optionally: Trigger additional actions if needed
          // this.triggerMail(documentNo);
        }
      },
      error: (err) => {
        alert('Failed to save');
      }
    });
  }
  filetoAttach : any;
  onImageUpload(event: Event,): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('image', file);

      // Make the API call to upload the image
      this.http.post(`${environment.serviceapiUrl}/uploadImage`, formData).subscribe({
        next: (response: any) => {
          if (response?.message === "File uploaded successfully") {
            this.filetoAttach= response.fileUrl; // Store the image URL
        

            //   alert('Image uploaded successfully!');
          }
        },
        error: (error) => {
          console.error('Image upload failed', error);
          alert('Image upload failed. Please try again.');
        },
      });
    }
  }
  currentImageUrl: string | null = null; // URL of the current image to view

  // openImageModal(imageUrl: string): void {
  //   this.currentImageUrl = imageUrl;
  //   this.isImageModalVisible = true;
  // }

  formatCarrierName(carrierName: string): string {
    if (!carrierName) return '';
  
    // Generate abbreviation
    const abbreviation = carrierName
      .split(' ') // Split into words
      .map(word => word.charAt(0)) // Take the first letter of each word
      .join(''); // Join them together
  
    return `${abbreviation}`;
  }
  isImage(url: string): boolean {
    return /\.(jpeg|jpg|gif|png|bmp|webp)$/i.test(url);
  }
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}