import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ChatbotService } from '../../services/chatbot.service';
import { DialogVariant, Message } from '../../models/dialog.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
})
export class Chat implements OnInit, AfterViewChecked {
  @ViewChild('scrollAnchor') scrollAnchor!: ElementRef;

  private chatbot = inject(ChatbotService);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  messages: Message[] = [];
  userInput = '';
  isFinished = false;
  isTyping = false;

  get activeChips(): string[] | undefined {
    if (!this.messages.length) return undefined;
    const last = this.messages[this.messages.length - 1];
    return last.role === 'bot' && last.chips?.length ? last.chips : undefined;
  }

  ngOnInit(): void {
    const variant = this.route.snapshot.data['variant'] as DialogVariant;
    this.chatbot.setVariant(variant);
    this.messages = [this.chatbot.getInitialMessage()];
  }

  private lastMessageCount = 0;

  ngAfterViewChecked(): void {
    if (this.messages.length !== this.lastMessageCount) {
      this.lastMessageCount = this.messages.length;
      this.scrollAnchor?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }

  sendMessage(text?: string): void {
    const input = (text ?? this.userInput).trim();
    if (!input || this.isFinished || this.isTyping) return;

    this.messages = [
      ...this.messages,
      { id: Date.now(), role: 'user', text: input, timestamp: new Date() },
    ];
    this.userInput = '';
    this.isTyping = true;

    setTimeout(() => {
      const response = this.chatbot.processInput(input);
      this.messages = [...this.messages, response];
      this.isTyping = false;
      if (this.chatbot.getCurrentState() === 'ABSCHLUSS') {
        this.isFinished = true;
      }
      this.cdr.detectChanges();
    }, 300);
  }

  formatText(text: string): SafeHtml {
    if (!text) return this.sanitizer.bypassSecurityTrustHtml('');
    const html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
    return this.sanitizer.bypassSecurityTrustHtml(`<p>${html}</p>`);
  }

  getProgress(): number {
    return this.chatbot.getProgress();
  }

  trackById(_: number, msg: Message): number {
    return msg.id;
  }
}
