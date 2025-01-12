import { Component } from '@angular/core';
import { ShipRequestService } from './ship-request.service';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-freight-feedback',
  templateUrl: './freight-feedback.component.html',
  styleUrl: './freight-feedback.component.scss'
})
export class FreightFeedbackComponent {
  mockEvent : any = [];
  shipdata : any;
  freightForm: FormGroup;
  totalFreight: number = 0;
  discountPattern: string = '^[0-9]+([.]{1}[0-9]{1,2})?$'; // Pattern for two decimal places
  approvalOptions = [
    { label: 'Approved', value: 'yes' },
    { label: 'Rejected', value: 'no' }
  ];
  constructor(private shipRequestService: ShipRequestService,private route: ActivatedRoute,private fb: FormBuilder ) { }

  ngOnInit(): void { 
    this.route.queryParams.subscribe(params => {
      // Extract parameters from the URL
      this.mockEvent.shiprequest_id = params['id'];  // Access the 'id' query param
      this.mockEvent.carrier =  params['Carrier'];  // Access the 'DocumentNumber' query param
      
      // Call fetchShipRequest using the extracted shiprequest_id
      if (this.mockEvent.shiprequest_id) {
        this.fetchShipRequest(this.mockEvent.shiprequest_id);
      }
      this.freightForm = this.fb.group({
        publishedFreight: ['', [Validators.required, Validators.min(0)]],
        discountPercentage: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
        customerApproval: ['', Validators.required],
        shipperApproval: ['', Validators.required]
      });
  
      // Subscribe to changes and perform calculations
      this.freightForm.get('publishedFreight')?.valueChanges.subscribe(value => {
        this.calculateTotalFreight();
      });
  
      this.freightForm.get('discountPercentage')?.valueChanges.subscribe(value => {
        this.calculateTotalFreight();
      });
    });
  }

  fetchShipRequest(requestId: number): void {
    this.shipRequestService.getShipRequest(requestId).subscribe({
      next: (data) => {
        // console.log('API Response:', data);
        this.shipdata = data?.[0]?.details; // Map the data as needed
        // console.log('API Response:', this.shipdata);

      },
      error: (err) => {
        // console.error('Error fetching ship request:', err);
      }
    });
  }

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

  calculateTotalFreight(): void {
    const publishedFreight = this.freightForm.get('publishedFreight')?.value || 0;
    const discountPercentage = this.freightForm.get('discountPercentage')?.value || 0;

    const discountAmount = (publishedFreight * discountPercentage) / 100;
    this.totalFreight = publishedFreight - discountAmount;
  }

  // Handle form submission
  onSubmit(): void {
    // Mark all fields as touched to trigger validation feedback
    if (this.freightForm.invalid) {
     this.higlight();
    }
    
    // Form is valid, proceed with the submission logic
    // console.log('Form submitted:', this.freightForm.value);

    this.updateCarrierFeedback(this.shipdata.freightQuoteData, 'FedEx',  this.freightForm.value ,this.shipdata);
    // console.log(this.shipdata)
    this.makeAPIcalltoUpdate();

    // Handle form submission logic here
  }

  updateCarrierFeedback(freightQuoteData: any[], carrierName: string, formData: any,data : any): void {
    // Find the carrier object by CarrierName
    const carrier = freightQuoteData.find(c => c.CarrierName === carrierName);

    if(data)
    {
      data.HeaderInfo.QuoteStatus = "Received"
    }
  
    if (carrier) {
      // Update the feedback for the found carrier
      carrier.quoteStatus = "Received"
      carrier.totalfreightcost = formData.publishedFreight * (1 - (formData.discountPercentage / 100));
      carrier.feedback = {
        totalFreightCost: formData.publishedFreight,          // Setting the freight cost
        totalPublishedFreight: formData.publishedFreight,    // Assuming this is the same as the publishedFreight
        totalDiscountPercentage: formData.discountPercentage, // Setting the discount percentage
        totalFreight: formData.publishedFreight * (1 - (formData.discountPercentage / 100)), // Calculating the total freight after discount
        customerApprovalStatus: formData.customerApproval,   // Customer approval status
        shipperApprovalStatus: formData.shipperApproval      // Shipper approval status
      };
      
      // console.log('Updated Carrier:', carrier);
    } else {
      // console.log('Carrier not found');
    }
  }
  

  higlight()
  {
    Object.values(this.freightForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }


  makeAPIcalltoUpdate()
  {
    this.shipRequestService.saveShipRequest(this.shipdata).subscribe(
      {
        next: (response) => {
          if (typeof response === 'string') {
            response = JSON.parse(response)
          }
          const documentNo = response.DocumentNumber || response?.HeaderInfo?.DocumentNumber;
         //  this.triggerMail(documentNo);
          if (response.id) {
          //   const alertSound = new Audio('../../assets/sounds//shippingdone.mp3'); // Path to your sound file
          //   alertSound.play().catch(error => {
          //     // console.error("Error playing sound:", error);
          //   });
          //   this.activeTabIndex = 1;
          //   // this.clearShipScreen();
          //   this.sendEmailstoRequested();
          // } else {
          //   this.warningPopup.showWarning('failed to save');
          }


        },
        error: (err) => {
        alert('failed to save');

        },
      });
  }
  

  onReject(): void {
    // Handle rejection logic here
    // console.log('Form rejected');
  }
}
