export const GetDateTimeFromNumber = (inputDate: number) => {
    //Check input value
    if (typeof Number(inputDate) != 'number' || isNaN(Number(inputDate)))
        return inputDate;

    // Extract year, month, and day
    const year = Math.floor(inputDate / 10000);
    const month = Math.floor((inputDate % 10000) / 100) - 1; // Subtract 1 because months are 0-based in JavaScript
    const day = inputDate % 100;
    // Create a Date object
    const date = new Date(year, month, day);
    // Convert the Date object to a local datetime string
    const localizedDate = date.toLocaleString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
    return new Date(localizedDate);
}

export const GetStatusPayload = (selectedCarrier: string) => {
    let payload: any;
    if(selectedCarrier === 'ups'){
        payload = {
            "CarrierDetails": {
                "Carrier": "UPS",
                "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
                "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
                "Reference1": "xyz"
            },
            "Packages": [
                {
                    "TrackingNumber": "1Z6825920390871345"
                }
            ]
        }
    }
    else if(selectedCarrier === 'fedex'){

        payload={
            "CarrierDetails": {
                "Carrier": "FEDEX",
                "UserId": "l74268712d9cbc46c6a246002dd196cd34",
                "Password": "2d6a0bbce81448ea9a24f669a01e1ec9",
                "Reference1": "xyz"
            },
            "Packages": [
                {
                    "TrackingNumber": "1234567890"
                }
            ]
        }
    }
    return payload;
  };

  export const GetStatusImageData = (statusCode: string) => {
    let statusImgData: any;
    if(statusCode?.toUpperCase() === '9E'){
        statusImgData = {
            src:"/assets/images/del.png",
            class:"none",
            alt:"Image Delivered",
            width:"200",
            height:"30",
            id: "imgDelivered"
        };
    }
    else if(statusCode?.toUpperCase() === 'OT'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Image Opened",
            width:"200",
            height:"30",
            id:"imgOpened"
        };
    }
    else if(statusCode?.toUpperCase() === 'IT'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Image for In Transict",
            width:"200",
            height:"30",
            id: "imgInTransit"
        };
    }
    else if(statusCode?.toUpperCase() === 'AR'){
        statusImgData = {
            src:"/assets/images/del.png",
            class:"none",
            alt:"Image Delivered",
            width:"200",
            height:"30",
            id: "imgDelivered"
        };
    }
    else if(statusCode?.toUpperCase() === 'DP'){
        statusImgData = {
            src:"/assets/images/ten.png",
            class:"none",
            alt:"Image Shipped",
            width:"200",
            height:"30",
            id:"imgShipped"
        };
    }
    else if(statusCode?.toUpperCase() === 'OR'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image Cancelled",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'OD'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image for On FedEx vehicle for delivery",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'RR'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image for Delivery option requested",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'AO'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image for Shipment arriving On-Time",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'PU'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image for Picked up",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'XD'){
        statusImgData = {
            src:"/assets/images/rec-2.png",
            class:"none",
            alt:"Image Drop-Off",
            width:"200",
            height:"30",
            id:"imgCancel"
        };
    }
    else if(statusCode?.toUpperCase() === 'MP'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Image Opened",
            width:"200",
            height:"30",
        }
    }
    else if(statusCode?.toUpperCase() === 'HP'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Image for Ready for recipient pickup",
            width:"200",
            height:"30",
        }
    }
    else if(statusCode?.toUpperCase() === 'HA'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Hold at location request accepted",
            width:"200",
            height:"30",
        }
    }
    else if(statusCode?.toUpperCase() === 'OC'){
        statusImgData = {
            src:"/assets/images/rec.png",
            class:"none",
            alt:"Shipment information sent to FedEx",
            width:"200",
            height:"30",
        }
    }
    else {
        statusImgData = {
            src:"",
            class:"none",
            alt:"Unknow status",
            width:"200",
            height:"30",
        }
    }
    return statusImgData;
  };

export const formatTrackingData = (apiResponse: any) => {
    // Step 1: Create an object to group events by date
    const groupedData = {};
    apiResponse.forEach(event => {
      // Extract the date from the DateTime field, ignoring the time
      const date = event.DateTime ? new Date(event.DateTime).toDateString():'';
  
      // If the date doesn't exist in groupedData, initialize it
      if (!groupedData[date]) {
        groupedData[date] = [];
      }
  
      // Push the current event to the corresponding date's array
      groupedData[date].push({
        data: {
          dateTime: event.DateTime ? new Date(event.DateTime).toLocaleString():'',
          activity: event.status,
          location: event.Location
        }
      });
    });

    // Step 2: Sort each date's events by time in descending order
    for (let date in groupedData) {
        groupedData[date].sort((a, b) => new Date(b.data.dateTime).getTime() - new Date(a.data.dateTime).getTime());
    }
  
    // Step 3: Convert groupedData into the desired format
    const result = Object.keys(groupedData)
        .filter(date => date != '')
        .map(date => {
        return {
            data: { dateTime: date },
            children: groupedData[date]
        };
        });
  
    return result;
}
  
export const TableformatTime = (input: string): string => {
    const date = new Date(input);
    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };
    return date.toLocaleTimeString('en-US', options);
  }
  
  
  export const TableformatDate = (input: string): string => {
    const date = new Date(input);
    const options: Intl.DateTimeFormatOptions = {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    };
    return date.toLocaleDateString('en-US', options).replace(/\//g, '/');
  }
  
  
  export const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
  
  export const  formatDate = (date: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    };
    return new Intl.DateTimeFormat('en-US', options).format(date);
  }

  export const  sortByTime = (details: any[]): any[] => {
    return details.sort((a, b) => {
      const timeA = convertTo24HourTime(a.time);
      const timeB = convertTo24HourTime(b.time);
      return timeA.getTime() - timeB.getTime();
    });
  }

  export const convertTo24HourTime = (time: string): Date => {
    const [timePart, period] = time.split(' ');
    let [hours, minutes] = timePart.split(':').map(Number);
  
    if (period === 'PM' && hours !== 12) {
      hours += 12;
    }
    if (period === 'AM' && hours === 12) {
      hours = 0;
    }
  
    return new Date(1970, 0, 1, hours, minutes);
  }

  export const groupByDate = (inputList: any[]): { [key: string]: any[] } => {
    return inputList.reduce((acc, item) => {
      if (!isISO8601Format(item.DateTime)) {
        item.DateTime = convertToISO8601(item.DateTime);
      }
      const dateKey = new Date(item.DateTime).toISOString().split('T')[0]; // Group by date in YYYY-MM-DD format
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(item);
      return acc;
    }, {} as { [key: string]: any[] });
  }

  export const isISO8601Format = (dateStr):any => {
    // Regular expression to check for ISO 8601 format
    const iso8601Pattern =
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+\-]\d{2}:\d{2})$/;
    return iso8601Pattern.test(dateStr);
  }
  
  export const convertToISO8601 = (dateStr):any => {
    // Parse the date and time string
    const [datePart, timePart, period] = dateStr.split(/[\s:]+/);
    const [month, day, year] = datePart.split('/').map(Number);
    const [hours, minutes] = [parseInt(timePart, 10), parseInt(timePart, 10)];
  
    // Adjust hours for AM/PM
    let hour24 = hours;
    if (period === 'PM' && hour24 !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
  
    // Create a Date object
    const date = new Date(year, month - 1, day, hour24, minutes);
  
    // Convert to ISO string
    let isoString = date.toISOString();
  
    // Adjust to local time zone offset (replace with actual timezone if known)
    const offset = new Date().getTimezoneOffset() * -1;
    const offsetHours = String(Math.floor(offset / 60)).padStart(2, '0');
    const offsetMinutes = String(offset % 60).padStart(2, '0');
    const offsetSign = offset >= 0 ? '+' : '-';
  
    // Format ISO 8601 with timezone offset
    isoString = isoString.replace(
      'Z',
      `${offsetSign}${offsetHours}:${offsetMinutes}`
    );
  
    return isoString;
  }

 export const  transformDataList = (inputList: any[]): any[] => {
    const filteredInputList = inputList.filter(
      (item) => item.DateTime !== undefined
    );
    const groupedData = groupByDate(filteredInputList);

    return Object.keys(groupedData)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime()) // Sort by date
      .map((date) => ({
        date: formatDate(new Date(date)),
        details: sortByTime(
          groupedData[date].map((entry) => ({
            time: formatTime(new Date(entry.DateTime)),
            location: entry.Location || '', // Handle optional location
            status: entry.status,
          }))
        ),
      }));
  }