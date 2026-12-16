import { handle } from '../server/app.js';

export default {
  fetch(request, env) {
    return handle(request, env);
  },
};
