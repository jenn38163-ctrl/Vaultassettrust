const axios = require('axios');
async function test() {
  try {
    const res = await axios.get('https://api.cloudflare.com/client/v4/user/tokens/verify', {
      headers: { 'Authorization': 'Bearer test' }
    });
    console.log(res.data);
  } catch (e) {
    console.log(e.message);
  }
}
test();
