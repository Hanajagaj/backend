const crypto = require('crypto');
const fetch = require('node-fetch');

const cashierCheckSendCreditDepositData = (data) => {
    if(data === undefined || data === null) {
        throw new Error('Something went wrong. Please try again in a few seconds.');
    } else if(data.amount === undefined || isNaN(data.amount) === true || Math.floor(data.amount) < 10) {
        throw new Error('Your provided deposit amount is invalid.');
    } else if(Math.floor(data.amount) < Math.floor(process.env.CREDIT_MIN_AMOUNT * 1000)) {
        throw new Error(`You can only deposit a min amount of R$${parseFloat(process.env.CREDIT_MIN_AMOUNT).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.`);
    }
}

const cashierCreditCreateSignature = (body) => {
    let signature = '';

    for(const key of Object.keys(body).sort()) {
        if(key !== 'signature' && typeof body[key] !== 'object') { signature = signature + body[key]; }
    }

    return crypto.createHash('sha256').update(`${signature}${process.env.ZEBRASMARKET_API_KEY}`).digest('hex');
}

const cashierCreditCreateTransaction = (body) => {
    return new Promise(async(resolve, reject) => {
        try {
            // Create headers object
            let headers = {
                'content-type': 'application/json;charset=UTF-8'
            };

            // Send create transaction request
            let response = await fetch(`https://api.zebrasmarket.com/partner/${process.env.ZEBRASMARKET_PARTNER}/trade_url`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(body)
            });

            // Check if the response is successful
            if(response.status === 200) {
                response = await response.json();
                resolve(response.data);
            } else {
                reject(new Error(`ERROR: ${response.statusText}`));
            }
        } catch(err) {
            reject(err);
        }
    });
}

const cashierCreditCreateUrl = (url, amount) => {
    return new Promise(async(resolve, reject) => {
        // Use fetch to send the amount directly instead of using Puppeteer
        const headers = {
            'content-type': 'application/json;charset=UTF-8'
        };
        const body = JSON.stringify({ url, amount });
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: headers,
                body: body
            });
            if (response.status === 200) {
                const data = await response.json();
                resolve(data);
            } else {
                reject(new Error(`ERROR: ${response.statusText}`));
            }
        } catch (err) {
            reject(err);
        }
    });
}

module.exports = {
    cashierCheckSendCreditDepositData,
    cashierCreditCreateSignature,
    cashierCreditCreateTransaction,
    cashierCreditCreateUrl
}
