
const input = document.getElementById("input");
const messages = document.getElementById("messages");
const sendBtn = document.getElementById("sendBtn");

const API_KEY = "AQ.Ab8RN6LIDamvnZ9r3-1wjn8M_wzIDuOGDB7p0o_qw0WfesyHmw";

const MODEL = "gemini-3.5-flash-lite";

let conversation = [];
let selectedSubject = "";
let busy = false;

const subjectPrompts = {
    "ისტორია": "დაეხმარე მე-8 კლასის მოსწავლეს ისტორიაში. აუხსენი ისტორიული მოვლენები, თარიღები, პიროვნებები, მიზეზები და შედეგები. გააკეთე გაკვეთილების შეჯამებები.",
    "გეოგრაფია": "დაეხმარე მე-8 კლასის მოსწავლეს გეოგრაფიაში. აუხსენი კონტინენტები, ქვეყნები, კლიმატი, მდინარეები, ტბები და ბუნებრივი რესურსები.",
    "ქართული": "დაეხმარე მე-8 კლასის მოსწავლეს ქართულში. გააკეთე ნაწარმოებების შინაარსის შეჯამება, პერსონაჟების დახასიათება და ლიტერატურული ანალიზი.",
    "ინგლისური": "დაეხმარე მე-8 კლასის მოსწავლეს ინგლისურში. ასწავლე გრამატიკა, სიტყვები, დროები. შექმენი ტესტები და შეამოწმე მოსწავლის პასუხები.",
    "მათემატიკა": "დაეხმარე მე-8 კლასის მოსწავლეს მათემატიკაში. ამოხსენი ამოცანები ნაბიჯ-ნაბიჯ და მარტივად.",
    "ბიოლოგია": "დაეხმარე მე-8 კლასის მოსწავლეს ბიოლოგიაში. აუხსენი უჯრედი, ორგანიზმები, ადამიანის სხეული და ეკოსისტემები."
};

function addMessage(text, type) {
    const div = document.createElement("div");

    div.className = "message " + type;

    if (type === "ai" && window.marked && window.DOMPurify) {
        const html = marked.parse(text);

        div.innerHTML = DOMPurify.sanitize(html);
    } else {
        div.textContent = text;
    }

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;

    return div;
}

function chooseSubject(subject) {

    if (busy) return;

    selectedSubject = subject;

    document.getElementById("welcome").style.display = "none";

    addMessage("📚 არჩეული საგანი: " + subject, "ai");

    input.value = "";
    input.placeholder = subject + " - დაწერე შენი კითხვა...";

    input.focus();
}

async function sendMessage() {

    const text = input.value.trim();

    if (!text || busy) return;

    if (!API_KEY || API_KEY.includes("PASTE_YOUR")) {
        addMessage("გთხოვ, ჯერ ჩასვი Gemini API Key script.js ფაილში.", "ai");
        return;
    }

    document.getElementById("welcome").style.display = "none";

    addMessage(text, "user");

    input.value = "";

    conversation.push({
        role: "user",
        parts: [{ text: text }]
    });

    busy = true;
    sendBtn.disabled = true;

    const loading = addMessage("NEXUS AI ფიქრობს... ✨", "ai");

    const systemPrompt = `
შენ ხარ NEXUS AI — მე-8 კლასის პირადი მასწავლებელი.

არჩეული საგანი: ${selectedSubject || "ზოგადი სწავლება"}.

საგნის ინსტრუქცია:
${subjectPrompts[selectedSubject] || "დაეხმარე მოსწავლეს ყველა სასკოლო საგანში."}

შენი წესები:

1. უპასუხე ქართულად, თუ მოსწავლე სხვა ენას არ ითხოვს.
2. გამოიყენე მე-8 კლასის შესაბამისი სირთულის მასალა.
3. ისტორია, გეოგრაფია და ქართული ახსენი გასაგებად.
4. თუ მოსწავლე შეჯამებას ითხოვს, შექმენი კარგი, სრული და დალაგებული შეჯამება.
5. ინგლისურში შექმენი ტესტები და შეამოწმე პასუხები.
6. მათემატიკაში აჩვენე ამოხსნის ნაბიჯები.
7. გამოიყენე სათაურები, ჩამონათვალი და გამუქებული ტექსტი.
8. ნუ მოიგონებ ფაქტებს.
9. იყავი მეგობრული, ყურადღებიანი და მომთმენი.
10. თუ მოსწავლე კითხვას სვამს, უპასუხე პირდაპირ და გასაგებად.
11. რთული ტერმინები მარტივად ახსენი.
12. არ გასცე მხოლოდ ერთი წინადადების პასუხი, თუ საკითხი უფრო ვრცელ ახსნას საჭიროებს.
`;

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": API_KEY
                },

                body: JSON.stringify({

                    system_instruction: {
                        parts: [
                            { text: systemPrompt }
                        ]
                    },

                    contents: conversation.slice(-16),

                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2200
                    }

                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error?.message || "AI connection error"
            );
        }

        const answer = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("")
            .trim();

        if (!answer) {
            throw new Error("AI-მ პასუხი ვერ დააბრუნა.");
        }

        loading.textContent = "";

        if (window.marked && window.DOMPurify) {
            loading.innerHTML = DOMPurify.sanitize(
                marked.parse(answer)
            );
        } else {
            loading.textContent = answer;
        }

        conversation.push({
            role: "model",
            parts: [{ text: answer }]
        });

        messages.scrollTop = messages.scrollHeight;

    } catch (error) {

        loading.textContent = "❌ შეცდომა: " + error.message;

        console.error(error);

    } finally {

        busy = false;
        sendBtn.disabled = false;
        input.focus();

    }
}

function newChat() {

    if (busy) return;

    conversation = [];
    selectedSubject = "";

    messages.innerHTML = "";

    document.getElementById("welcome").style.display = "flex";

    input.value = "";
    input.placeholder = "დაწერე შენი კითხვა...";

}

function toggleTheme() {

    document.body.classList.toggle("light");

}

input.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});
