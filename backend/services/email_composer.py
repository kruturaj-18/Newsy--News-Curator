"""
Newsy — Email Composer Service
Generates clean, tracking-free email digests.
No pixels. No wrapped links. No surveillance.
"""
from datetime import datetime, timezone


def compose_digest_html(articles: list[dict], interests: list[str]) -> str:
    """Generate a clean HTML email digest. Zero tracking elements."""
    
    date_str = datetime.now(timezone.utc).strftime("%A, %B %d, %Y")
    interest_str = ", ".join(interests)
    
    articles_html = ""
    for i, article in enumerate(articles, 1):
        articles_html += f"""
        <tr>
          <td style="padding: 24px 0; border-bottom: 1px solid #1e1e2e;">
            <div style="font-size: 12px; font-weight: 700; color: #8b5cf6; margin-bottom: 6px;">
              #{i}
            </div>
            <div style="font-size: 17px; font-weight: 700; color: #e8edf5; margin-bottom: 8px; line-height: 1.4;">
              {article['title']}
            </div>
            <div style="font-size: 14px; color: #8892a6; line-height: 1.6; margin-bottom: 10px;">
              {article.get('summary', '')}
            </div>
            <div style="font-size: 13px; color: #565e70;">
              {article.get('source_name', 'Unknown')} · {_format_date(article.get('published', ''))} · 
              <a href="{article['link']}" style="color: #06b6d4; text-decoration: none; font-weight: 600;">
                Read more →
              </a>
            </div>
          </td>
        </tr>
        """
    
    html = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Newsy — Your Daily Digest</title>
</head>
<body style="margin: 0; padding: 0; background-color: #06060b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #06060b;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #0c0c14; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden;">
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.06);">
              <div style="font-size: 22px; font-weight: 800; color: #e8edf5; letter-spacing: -0.5px;">
                📰 NEWSY
              </div>
              <div style="font-size: 13px; color: #565e70; margin-top: 6px;">
                Your Daily Digest · {date_str}
              </div>
            </td>
          </tr>
          
          <!-- Interests -->
          <tr>
            <td style="padding: 20px 32px 0;">
              <div style="font-size: 13px; color: #565e70; padding-bottom: 16px; border-bottom: 1px dashed rgba(255,255,255,0.06);">
                Based on your interests: 
                <span style="color: #a78bfa; font-weight: 600;">{interest_str}</span>
              </div>
            </td>
          </tr>
          
          <!-- Articles -->
          <tr>
            <td style="padding: 0 32px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                {articles_html}
              </table>
            </td>
          </tr>
          
          <!-- Feedback -->
          <tr>
            <td style="padding: 24px 32px; text-align: center; border-top: 1px solid rgba(255,255,255,0.06);">
              <div style="font-size: 13px; color: #565e70; margin-bottom: 12px;">
                How was this digest?
              </div>
              <span style="display: inline-block; margin: 0 6px; padding: 8px 16px; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; font-size: 13px; color: #8892a6; cursor: pointer;">
                👍 More like this
              </span>
              <span style="display: inline-block; margin: 0 6px; padding: 8px 16px; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; font-size: 13px; color: #8892a6; cursor: pointer;">
                👎 Less like this
              </span>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; text-align: center; background-color: rgba(255,255,255,0.015); border-top: 1px solid rgba(255,255,255,0.06);">
              <div style="font-size: 12px; color: #565e70; line-height: 1.8;">
                No tracking. No profiling. Just news.<br>
                <a href="#" style="color: #f43f5e; text-decoration: none; font-weight: 600;">Unsubscribe</a>
                — instantly deletes all your data.
              </div>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""
    
    return html


def compose_digest_plaintext(articles: list[dict], interests: list[str]) -> str:
    """Generate a clean plaintext email digest."""
    
    date_str = datetime.now(timezone.utc).strftime("%A, %B %d, %Y")
    interest_str = ", ".join(interests)
    
    lines = [
        "─" * 50,
        "NEWSY — Your Daily Digest",
        date_str,
        "─" * 50,
        "",
        f"Based on your interests: {interest_str}",
        "",
    ]
    
    for i, article in enumerate(articles, 1):
        lines.append(f"{i}. {article['title']}")
        if article.get('summary'):
            lines.append(f"   → {article['summary']}")
        lines.append(f"   → Read more ({article.get('source_name', 'Unknown')}): {article['link']}")
        lines.append("")
    
    lines.extend([
        "─" * 50,
        "[👍 More like this]  [👎 Less like this]  [Unsubscribe]",
        "",
        "No tracking. No profiling. Just news.",
        "─" * 50,
    ])
    
    return "\n".join(lines)


def _format_date(iso_date: str) -> str:
    """Format an ISO date string to a human-readable format."""
    try:
        dt = datetime.fromisoformat(iso_date)
        now = datetime.now(timezone.utc)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        
        diff = now - dt
        if diff.days == 0:
            return "Today"
        elif diff.days == 1:
            return "Yesterday"
        else:
            return dt.strftime("%b %d")
    except (ValueError, TypeError):
        return "Recent"
