// CloudFront Function (cloudfront-js-2.0), viewer request, default behaviour.
// Every page lives at a URL ending in "/" (aws-architect stores "route/" keys).
// Redirect "/de/notfall" to "/de/notfall/" so each page has exactly one URL.
// Files (anything with a dot in the last segment) pass through untouched.
// Unit-tested in api/test/viewer-request.test.ts.

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var last = uri.substring(uri.lastIndexOf('/') + 1);
  if (last !== '' && last.indexOf('.') === -1) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: uri + '/' + queryString(request.querystring) },
        'cache-control': { value: 'public, max-age=86400' }
      }
    };
  }
  return request;
}

function queryString(qs) {
  var parts = [];
  for (var key in qs) {
    var entry = qs[key];
    var values = entry.multiValue ? entry.multiValue : [entry];
    for (var i = 0; i < values.length; i++) {
      parts.push(values[i].value === '' ? key : key + '=' + values[i].value);
    }
  }
  return parts.length ? '?' + parts.join('&') : '';
}
