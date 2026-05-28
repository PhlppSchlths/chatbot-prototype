import { Injectable } from '@angular/core';
import {
  DialogVariant,
  DialogState,
  Message,
  OutfitPreferences,
  OutfitSuggestion,
} from '../models/dialog.model';

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private state: DialogState = 'START';
  private variant: DialogVariant = 'A';
  private prefs: OutfitPreferences = {};
  private msgId = 0;

  setVariant(variant: DialogVariant): void {
    this.variant = variant;
    this.state = 'START';
    this.prefs = {};
    this.msgId = 0;
  }

  getInitialMessage(): Message {
    this.state = 'ANLASS';
    const text =
      this.variant === 'A'
        ? `Herzlich willkommen! Ich freue mich, Ihnen bei der Auswahl des perfekten Outfits zu helfen.\n\nWir werden gemeinsam einige Fragen durchgehen – das dauert nur wenige Minuten. Am Ende erhalten Sie eine übersichtliche Zusammenfassung Ihrer Angaben sowie passende Outfit-Vorschläge.\n\nStarten wir mit dem Anlass: **Für welches Event suchen Sie ein Outfit?** (z. B. Geburtstagsfeier, Firmenfeier oder Hochzeitsparty)`
        : `Für welchen Anlass suchen Sie ein Outfit?`;
    return this.bot(text);
  }

  processInput(input: string): Message {
    const val = input.trim();
    switch (this.state) {
      case 'ANLASS':
        this.prefs.anlass = val;
        return this.advance('STIL', val);
      case 'STIL':
        this.prefs.stil = val;
        return this.advance('FORMALITAET', val);
      case 'FORMALITAET':
        this.prefs.formalitaet = val;
        return this.advance('FARBEN', val);
      case 'FARBEN':
        this.prefs.farben = val;
        return this.advance('KOMFORT', val);
      case 'KOMFORT':
        this.prefs.komfort = val;
        return this.advance('BUDGET', val);
      case 'BUDGET':
        this.prefs.budget = val;
        return this.advance('BESONDERE_ANFORDERUNGEN', val);
      case 'BESONDERE_ANFORDERUNGEN':
        this.prefs.besondereAnforderungen = val;
        return this.advance('ZUSAMMENFASSUNG', val);
      case 'ZUSAMMENFASSUNG':
        this.state = 'ABSCHLUSS';
        return this.bot(
          this.variant === 'A'
            ? `Vielen Dank für das Gespräch! Ich hoffe, die Zusammenfassung und die Vorschläge sind hilfreich für Sie.\n\nViel Freude beim Event!`
            : `Fertig.`
        );
      default:
        return this.bot('');
    }
  }

  private advance(next: DialogState, prev: string): Message {
    this.state = next;
    return this.variant === 'A' ? this.highGuidance(next, prev) : this.lowGuidance(next);
  }

  private highGuidance(state: DialogState, prev: string): Message {
    switch (state) {
      case 'STIL':
        return this.bot(
          `Vielen Dank! „${prev}" – das klingt nach einem schönen Anlass.\n\nAls Nächstes würde ich gerne verstehen, welche **Wirkung** Sie mit Ihrem Outfit erzielen möchten. Soll es zum Beispiel elegant und klassisch wirken, modern und trendy, oder eher entspannt und natürlich?`
        );
      case 'FORMALITAET':
        return this.bot(
          `Gut, Ihre Stilwünsche habe ich notiert.\n\nJetzt klären wir den **Formalitätsgrad**: Wie förmlich soll Ihr Outfit sein? Sie können eine der Optionen wählen oder es mir in eigenen Worten beschreiben.`,
          ['Sehr formal', 'Semi-formal', 'Smart Casual', 'Casual']
        );
      case 'FARBEN':
        return this.bot(
          `Ausgezeichnet! Das gibt mir schon eine gute Richtung.\n\nNun sprechen wir über **Farben**: Haben Sie bestimmte Farbtöne, die Sie bevorzugen, oder gibt es Farben, die Sie lieber vermeiden möchten?`,
          ['Neutral / Erdtöne', 'Dunkle Töne', 'Helle Töne', 'Kräftige Farben', 'Keine Präferenz']
        );
      case 'KOMFORT':
        return this.bot(
          `Schön, ich notiere Ihre Farbwünsche.\n\nKommen wir nun zu **Passform und Tragekomfort**: Wie soll sich das Outfit anfühlen und sitzen? Bevorzugen Sie zum Beispiel körperbetonte Schnitte, eine lockere Silhouette oder etwas dazwischen?`
        );
      case 'BUDGET':
        return this.bot(
          `Perfekt – Komfort ist ein wichtiger Faktor!\n\nAls Nächstes geht es ums **Budget**: Haben Sie eine bestimmte Preisspanne im Kopf?`,
          ['Bis 50 €', '50–100 €', '100–200 €', 'Über 200 €', 'Offen']
        );
      case 'BESONDERE_ANFORDERUNGEN':
        return this.bot(
          `Vielen Dank – Ihr Budget habe ich notiert.\n\nZum Abschluss noch eine letzte Frage: Gibt es **besondere Anforderungen**? Zum Beispiel bestimmte Materialien, Nachhaltigkeitswünsche oder sonstige Aspekte. Falls nicht, schreiben Sie einfach „Keine".`
        );
      case 'ZUSAMMENFASSUNG':
        return this.buildSummary(
          `Herzlichen Dank – Sie haben mir alle wichtigen Informationen gegeben! Hier ist Ihre Zusammenfassung und passende Outfit-Vorschläge.\n\nBei Anpassungswünschen können Sie diese kurz mitteilen oder das Gespräch direkt beenden.`
        );
      default:
        return this.bot('');
    }
  }

  private lowGuidance(state: DialogState): Message {
    switch (state) {
      case 'STIL':
        return this.bot('Welche Wirkung soll das Outfit haben?');
      case 'FORMALITAET':
        return this.bot('Formalitätsgrad?', ['Sehr formal', 'Semi-formal', 'Smart Casual', 'Casual']);
      case 'FARBEN':
        return this.bot('Farbwünsche?', [
          'Neutral / Erdtöne',
          'Dunkle Töne',
          'Helle Töne',
          'Kräftige Farben',
          'Keine Präferenz',
        ]);
      case 'KOMFORT':
        return this.bot('Passform und Komfort?');
      case 'BUDGET':
        return this.bot('Budget?', ['Bis 50 €', '50–100 €', '100–200 €', 'Über 200 €', 'Offen']);
      case 'BESONDERE_ANFORDERUNGEN':
        return this.bot('Besondere Anforderungen?');
      case 'ZUSAMMENFASSUNG':
        return this.buildSummary('Zusammenfassung:');
      default:
        return this.bot('');
    }
  }

  private buildSummary(text: string): Message {
    return {
      id: ++this.msgId,
      role: 'bot',
      text,
      isSummary: true,
      summary: { ...this.prefs },
      suggestions: this.generateSuggestions(),
      chips: ['Gespräch beenden'],
      timestamp: new Date(),
    };
  }

  private generateSuggestions(): OutfitSuggestion[] {
    const f = (this.prefs.formalitaet ?? '').toLowerCase();
    const farben = this.prefs.farben ?? 'klassische Farben';
    const stil = this.prefs.stil ?? 'zeitlos';

    if (f.includes('sehr formal')) {
      return [
        {
          title: 'Klassischer Anzug / Hosenanzug',
          description: `Tadellos geschnittener Anzug oder Hosenanzug in ${farben}. Dazu ein edles Hemd oder eine Bluse und dezente Accessoires.`,
        },
        {
          title: 'Formelles Abendkleid / Abend-Outfit',
          description: `Elegantes Kleid oder formelles Abend-Outfit im Stil „${stil}". Feine Schuhe und ein schlichtes Accessoire runden den Look ab.`,
        },
        {
          title: 'Maßgeschneiderter Look',
          description: `Maßgeschneidertes Outfit mit ${farben}-Akzenten und hochwertigen Details für maximale Eleganz.`,
        },
      ];
    }

    if (f.includes('smart casual')) {
      return [
        {
          title: 'Smart-Casual-Kombination',
          description: `Elegante Chinos oder Stoffhose mit einem gepflegten Hemd oder einer Bluse in ${farben}. Gepflegt und entspannt zugleich.`,
        },
        {
          title: 'Blazer-Look',
          description: `Leichter Blazer über einem lockeren Oberteil im Stil „${stil}". Flexibel und stilsicher für den ganzen Abend.`,
        },
        {
          title: 'Modernes Casual-Outfit',
          description: `Gut sitzende Hose mit stilvollem Oberteil in ${farben}. Dezente Accessoires als finales Detail.`,
        },
      ];
    }

    if (f.includes('casual')) {
      return [
        {
          title: 'Entspannter Casual-Look',
          description: `Jeans oder bequeme Hose mit einem schicken Oberteil in ${farben}. Komfortables Schuhwerk für den ganzen Abend.`,
        },
        {
          title: 'Lässiges Statement-Outfit',
          description: `Auffälliges, aber bequemes Outfit im Stil „${stil}". Persönliche Accessoires als Highlight.`,
        },
        {
          title: 'Casual mit Stil',
          description: `Bequeme Schnitte mit modischen Details. Den ganzen Abend komfortabel und ansprechend.`,
        },
      ];
    }

    // Semi-formal (default)
    return [
      {
        title: 'Eleganter Semi-formeller Look',
        description: `Midi-Kleid oder Blazer mit Hose in ${farben}. Gepflegt und angemessen für semi-formelle Anlässe.`,
      },
      {
        title: 'Business-Casual-Mix',
        description: `Hochwertige Alltagskleidung mit formellen Akzenten im Stil „${stil}". Passend für Events wie Ihren Anlass.`,
      },
      {
        title: 'Vielseitiges Semi-formelles Outfit',
        description: `Elegantes Oberteil mit stilvoller Hose oder Rock in ${farben}. Flexibel und dabei stilvoll.`,
      },
    ];
  }

  private bot(text: string, chips?: string[]): Message {
    return { id: ++this.msgId, role: 'bot', text, chips, timestamp: new Date() };
  }

  getCurrentState(): DialogState {
    return this.state;
  }

  getProgress(): number {
    const order: DialogState[] = [
      'ANLASS',
      'STIL',
      'FORMALITAET',
      'FARBEN',
      'KOMFORT',
      'BUDGET',
      'BESONDERE_ANFORDERUNGEN',
      'ZUSAMMENFASSUNG',
      'ABSCHLUSS',
    ];
    const idx = order.indexOf(this.state);
    return idx < 0 ? 0 : Math.round((idx / (order.length - 1)) * 100);
  }
}
